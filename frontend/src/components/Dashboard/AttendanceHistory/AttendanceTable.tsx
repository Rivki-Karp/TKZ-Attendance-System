import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
} from '@mui/material';
import type { AttendanceRecord } from '../../../models/attendance';
import AttendanceRow from './AttendanceRow';

const COLUMNS = ['#', 'Clock In', 'Clock Out', 'Duration', 'Status'];

interface Props {
  records: AttendanceRecord[];
  page: number;
}

export default function AttendanceTable({ records, page }: Props) {
  return (
    <TableContainer>
      <Table size="small">
        <TableHead>
          <TableRow sx={{ bgcolor: 'grey.50' }}>
            {COLUMNS.map((col) => (
              <TableCell
                key={col}
                sx={{ fontWeight: 600, fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}
              >
                {col}
              </TableCell>
            ))}
          </TableRow>
        </TableHead>
        <TableBody>
          {!records.length ? (
            <TableRow>
              <TableCell colSpan={5} align="center" sx={{ py: 5, color: 'text.disabled' }}>
                No attendance records found.
              </TableCell>
            </TableRow>
          ) : records.map((rec, idx) => (
            <AttendanceRow key={rec.id} record={rec} index={idx} page={page} />
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
}
