import {
  Box,
  Button,
  Chip,
  CircularProgress,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material';
import type { AdminAttendanceRecord } from '../../models/attendance';
import { toZurichString, formatDuration } from '../../utils/format';

const STATUS_COLOR: Record<string, 'success' | 'error' | 'default'> = {
  Open:    'success',
  Flagged: 'error',
};

const COLUMNS = ['#', 'Employee', 'Clock In', 'Clock Out', 'Duration', 'Status'];

interface Props {
  records: AdminAttendanceRecord[] | undefined;
  isLoading: boolean;
  isFetching: boolean;
  page: number;
  pageSize: number;
  hasNext: boolean;
  hasPrev: boolean;
  onPrev: () => void;
  onNext: () => void;
}

export default function AttendanceTable({
  records,
  isLoading,
  isFetching,
  page,
  pageSize,
  hasNext,
  hasPrev,
  onPrev,
  onNext,
}: Props) {
  return (
    <Paper elevation={2} sx={{ borderRadius: 3, overflow: 'hidden' }}>
      <Box sx={{ px: 3, py: 2, borderBottom: '1px solid', borderColor: 'divider' }}>
        <Typography variant="subtitle1" fontWeight={600}>
          All Attendance Records
        </Typography>
      </Box>

      {isLoading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
          <CircularProgress />
        </Box>
      ) : (
        <Box sx={{ position: 'relative' }}>
          {isFetching && (
            <Box sx={{
              position: 'absolute', inset: 0,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              bgcolor: 'rgba(255,255,255,0.65)', zIndex: 2,
            }}>
              <CircularProgress size={36} />
            </Box>
          )}
        <TableContainer>
          <Table size="small">
            <TableHead>
              <TableRow sx={{ bgcolor: 'grey.50' }}>
                {COLUMNS.map((col) => (
                  <TableCell key={col} sx={{ fontWeight: 700, fontSize: '0.75rem', textTransform: 'uppercase', color: 'text.secondary' }}>
                    {col}
                  </TableCell>
                ))}
              </TableRow>
            </TableHead>

            <TableBody>
              {!records?.length ? (
                <TableRow>
                  <TableCell colSpan={6} align="center" sx={{ py: 6, color: 'text.disabled' }}>
                    No records found.
                  </TableCell>
                </TableRow>
              ) : (
                records.map((rec, idx) => (
                  <TableRow key={rec.id} hover>
                    <TableCell sx={{ color: 'text.disabled', fontSize: '0.75rem' }}>
                      {(page - 1) * pageSize + idx + 1}
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" fontWeight={600}>{rec.employeeFullName}</Typography>
                      <Typography variant="caption" color="text.secondary">{rec.employeeEmail}</Typography>
                    </TableCell>
                    <TableCell>{toZurichString(rec.clockIn)}</TableCell>
                    <TableCell>{rec.clockOut ? toZurichString(rec.clockOut) : '—'}</TableCell>
                    <TableCell sx={{ fontVariantNumeric: 'tabular-nums' }}>
                      {formatDuration(rec.duration)}
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={rec.status}
                        color={STATUS_COLOR[rec.status] ?? 'default'}
                        size="small"
                        variant="outlined"
                      />
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>
        </Box>
      )}

      <Box
        sx={{
          px: 3, py: 2,
          borderTop: '1px solid', borderColor: 'divider',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        }}
      >
        <Button size="small" variant="outlined" disabled={!hasPrev || isFetching} onClick={onPrev}>
          ← Previous
        </Button>
        <Typography variant="body2" color="text.secondary">Page {page}</Typography>
        <Button size="small" variant="outlined" disabled={!hasNext || isFetching} onClick={onNext}>
          Next →
        </Button>
      </Box>
    </Paper>
  );
}


