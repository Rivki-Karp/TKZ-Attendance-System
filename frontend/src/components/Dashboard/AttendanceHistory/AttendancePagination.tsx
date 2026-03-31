import { Button, CardContent, Typography } from '@mui/material';
import { ArrowBack, ArrowForward } from '@mui/icons-material';

interface Props {
  page: number;
  hasPrev: boolean;
  hasNext: boolean;
  isFetching: boolean;
  onPrev: () => void;
  onNext: () => void;
}

export default function AttendancePagination({ page, hasPrev, hasNext, isFetching, onPrev, onNext }: Props) {
  return (
    <CardContent
      sx={{
        borderTop: 1,
        borderColor: 'divider',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        py: '12px !important',
      }}
    >
      <Button
        variant="contained"
        color="inherit"
        size="small"
        startIcon={<ArrowBack />}
        onClick={onPrev}
        disabled={!hasPrev || isFetching}
      >
        Previous
      </Button>
      <Typography variant="body2" color="text.secondary">Page {page}</Typography>
      <Button
        variant="contained"
        color="inherit"
        size="small"
        endIcon={<ArrowForward />}
        onClick={onNext}
        disabled={!hasNext || isFetching}
      >
        Next
      </Button>
    </CardContent>
  );
}
