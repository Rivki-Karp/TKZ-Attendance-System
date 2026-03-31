import { Chip, TableCell, TableRow } from '@mui/material';
import type { AttendanceRecord } from '../../../models/attendance';
import { formatDuration, PAGE_SIZE, toZurichString } from './utils';

interface Props {
  record: AttendanceRecord;
  index: number;
  page: number;
}

export default function AttendanceRow({ record, index, page }: Props) {
  return (
    <TableRow hover>
      <TableCell sx={{ color: 'text.disabled', fontSize: '0.75rem' }}>
        {(page - 1) * PAGE_SIZE + index + 1}
      </TableCell>
      <TableCell>{toZurichString(record.clockIn)}</TableCell>
      <TableCell>{record.clockOut ? toZurichString(record.clockOut) : '—'}</TableCell>
      <TableCell sx={{ fontVariantNumeric: 'tabular-nums' }}>{formatDuration(record.duration)}</TableCell>
      <TableCell>
        <Chip
          label={record.clockOut ? 'Completed' : 'Active'}
          size="small"
          color={record.clockOut ? 'default' : 'success'}
          variant="outlined"
        />
      </TableCell>
    </TableRow>
  );
}
