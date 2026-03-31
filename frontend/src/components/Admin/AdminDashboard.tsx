import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Alert, Box } from '@mui/material';

import { logout } from '../../store/slices/authSlice';
import { getAdminAttendance } from '../../services/attendanceApi';
import { useAppDispatch } from '../../hooks/useAppDispatch';
import { useAppSelector } from '../../hooks/useAppSelector';
import type { AdminAttendanceRecord } from '../../models/attendance';

import AppHeader from '../Common/AppHeader';
import FilterBar from './FilterBar';
import AttendanceTable from './AttendanceTable';
import AddUserDialog from './AddUserDialog';
import { toZurichString, formatDuration } from '../../utils/format';
import { PAGE_SIZE } from '../../constants/storageKeys';
import { logoutSession } from '../../services/attendanceApi';

function exportToCsv(records: AdminAttendanceRecord[]): void {
  const header = ['Employee', 'Email', 'Clock In', 'Clock Out', 'Duration', 'Status'];
  const rows = records.map((r) => [
    r.employeeFullName,
    r.employeeEmail,
    toZurichString(r.clockIn),
    r.clockOut ? toZurichString(r.clockOut) : '',
    formatDuration(r.duration),
    r.status,
  ]);
  const csv = [header, ...rows]
    .map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(','))
    .join('\r\n');

  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url  = URL.createObjectURL(blob);
  const a    = document.createElement('a');
  a.href     = url;
  a.download = `attendance_${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

export default function AdminDashboard() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const user     = useAppSelector((s) => s.auth.user);

  const [page, setPage] = useState(1);
  const [records,    setRecords]    = useState<AdminAttendanceRecord[]>([]);
  const [isLoading,  setIsLoading]  = useState(true);
  const [isFetching, setIsFetching] = useState(false);
  const [fetchError, setFetchError] = useState(false);
  const [filterValues, setFilterValues] = useState({
    employeeIdInput: '',
    fromDate: '',
    toDate: '',
  });

  const [appliedFilters, setAppliedFilters] = useState<{
    employeeId?: number; fromDate?: string; toDate?: string;
  }>({});

  const [addUserOpen, setAddUserOpen] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    setIsFetching(true);
    setFetchError(false);
    getAdminAttendance({ page, pageSize: PAGE_SIZE, ...appliedFilters }, controller.signal)
      .then((data) => setRecords(data))
      .catch(() => { if (!controller.signal.aborted) setFetchError(true); })
      .finally(() => { if (!controller.signal.aborted) { setIsLoading(false); setIsFetching(false); } });
    return () => controller.abort();
  }, [page, appliedFilters]);

  const handleFilterChange = (field: keyof typeof filterValues, value: string) =>
    setFilterValues((prev) => ({ ...prev, [field]: value }));

  const handleApply = () => {
    setPage(1);
    const parsedId = parseInt(filterValues.employeeIdInput, 10);
    setAppliedFilters({
      employeeId: filterValues.employeeIdInput && !isNaN(parsedId) ? parsedId : undefined,
      fromDate:   filterValues.fromDate || undefined,
      toDate:     filterValues.toDate   || undefined,
    });
  };

  const handleReset = () => {
    setFilterValues({ employeeIdInput: '', fromDate: '', toDate: '' });
    setPage(1);
    setAppliedFilters({});
  };

  const handleLogout = async () => {
    await logoutSession();
    dispatch(logout());
    navigate('/login', { replace: true });
  };

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: 'grey.100' }}>
      <AppHeader
        subtitle="Admin Panel"
        userName={user?.fullName ?? ''}
        badge="Manager"
        onLogout={handleLogout}
        onMyDashboard={() => navigate('/dashboard')}
      />

      <Box
        component="main"
        sx={{ maxWidth: 1100, mx: 'auto', px: 3, py: 4, display: 'flex', flexDirection: 'column', gap: 3 }}
      >
        <FilterBar
          values={filterValues}
          onChange={handleFilterChange}
          onApply={handleApply}
          onReset={handleReset}
          onExport={() => records?.length && exportToCsv(records)}
          canExport={!!records?.length}
          onAddUser={() => setAddUserOpen(true)}
        />

        <AddUserDialog
          open={addUserOpen}
          onClose={() => setAddUserOpen(false)}
          onSuccess={() => setAddUserOpen(false)}
        />

        {fetchError && (
          <Alert severity="error">Failed to load records. Please try again.</Alert>
        )}

        <AttendanceTable
          records={records}
          isLoading={isLoading}
          isFetching={isFetching}
          page={page}
          pageSize={PAGE_SIZE}
          hasNext={(records.length) === PAGE_SIZE}
          hasPrev={page > 1}
          onPrev={() => setPage((p) => p - 1)}
          onNext={() => setPage((p) => p + 1)}
        />
      </Box>
    </Box>
  );
}
