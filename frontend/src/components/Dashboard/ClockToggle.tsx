import { useState } from 'react';
import {
  Alert,
  Box,
  ButtonBase,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Typography,
} from '@mui/material';
import {
  useGetActiveSessionQuery,
  useClockInMutation,
  useClockOutMutation,
} from '../../store/api/attendanceApi';

type Flash = { text: string; type: 'success' | 'error' };

/** Formats a UTC ISO string as a human-readable Zurich local time. */
function toZurichString(isoUtc: string): string {
  return new Date(isoUtc).toLocaleString('en-CH', {
    timeZone: 'Europe/Zurich',
    dateStyle: 'medium',
    timeStyle: 'short',
  });
}

export default function ClockToggle() {
  const { data: activeSession, isLoading } = useGetActiveSessionQuery();
  const [clockIn,  { isLoading: isClockinIn   }] = useClockInMutation();
  const [clockOut, { isLoading: isClockingOut }] = useClockOutMutation();
  const [flash, setFlash] = useState<Flash | null>(null);

  const isWorking = !!activeSession;
  const isBusy    = isClockinIn || isClockingOut;
  const handleClockAction = async () => {
    setFlash(null);
    try {
      const result = isWorking
        ? await clockOut().unwrap()
        : await clockIn().unwrap();
      setFlash({ text: result.message, type: result.success ? 'success' : 'error' });
      setTimeout(() => setFlash(null), 4000);
    } catch {
      setFlash({ text: 'Request failed. Please try again.', type: 'error' });
      setTimeout(() => setFlash(null), 4000);
    }
  };

  if (isLoading) {
    return (
      <Box display="flex" justifyContent="center" py={6}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Card elevation={2} sx={{ borderRadius: 3 }}>
      <CardContent sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2.5, py: 4 }}>

        {/* Status badge */}
        <Chip
          size="small"
          label={isWorking ? 'Currently Working' : 'Not Clocked In'}
          color={isWorking ? 'success' : 'default'}
          variant="outlined"
        />

        {/* Clock-in start time + elapsed */}
        {isWorking && activeSession && (
          <>
            <Typography variant="body2" color="text.secondary">
              Started:{' '}
              <Box component="span" fontWeight={500} color="text.primary">
                {toZurichString(activeSession.clockIn)}
              </Box>
              {' '}(Zurich)
            </Typography>
          </>
        )}

        {/* Big clock-in / clock-out button */}
        <ButtonBase
          onClick={handleClockAction}
          disabled={isBusy}
          aria-label={isWorking ? 'Clock Out' : 'Clock In'}
          sx={{
            width: 160, height: 160,
            borderRadius: '50%',
            bgcolor: isWorking ? 'error.main' : 'success.main',
            color: 'white',
            fontWeight: 700,
            fontSize: '1.25rem',
            boxShadow: isWorking
              ? '0 8px 24px rgba(239,68,68,0.35)'
              : '0 8px 24px rgba(34,197,94,0.35)',
            transition: 'transform 0.2s, filter 0.2s',
            '&:hover': { filter: 'brightness(0.9)', transform: 'scale(1.05)' },
            '&:active': { transform: 'scale(0.95)' },
            '&.Mui-disabled': { opacity: 0.6, cursor: 'not-allowed' },
          }}
        >
          {isBusy ? <CircularProgress size={28} sx={{ color: 'white' }} /> : (isWorking ? 'Clock Out' : 'Clock In')}
        </ButtonBase>

        {/* Flash message */}
        {flash && (
          <Alert severity={flash.type} variant="outlined" sx={{ py: 0 }}>
            {flash.text}
          </Alert>
        )}

      </CardContent>
    </Card>
  );
}
