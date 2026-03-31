import { useState } from 'react';
import { Box, Card, CardHeader, CircularProgress, Typography } from '@mui/material';
import { useGetHistoryQuery } from '../../../store/api/attendanceApi';
import AttendanceTable from './AttendanceTable';
import AttendancePagination from './AttendancePagination';
import { PAGE_SIZE } from './utils';

export default function AttendanceHistory() {
  const [page, setPage] = useState(1);
  const { data: records, isLoading, isFetching } = useGetHistoryQuery({ page, pageSize: PAGE_SIZE });

  if (isLoading) {
    return (
      <Box display="flex" justifyContent="center" py={5}>
        <CircularProgress />
      </Box>
    );
  }

  const hasNext = (records?.length ?? 0) === PAGE_SIZE;
  const hasPrev = page > 1;

  return (
    <Card elevation={2} sx={{ borderRadius: 3, overflow: 'hidden' }}>
      <CardHeader
        title={<Typography variant="subtitle1" fontWeight={600}>Attendance History</Typography>}
        sx={{ borderBottom: 1, borderColor: 'divider', py: 2 }}
      />
      <AttendanceTable records={records ?? []} page={page} />
      <AttendancePagination
        page={page}
        hasPrev={hasPrev}
        hasNext={hasNext}
        isFetching={isFetching}
        onPrev={() => setPage((p) => p - 1)}
        onNext={() => setPage((p) => p + 1)}
      />
    </Card>
  );
}
