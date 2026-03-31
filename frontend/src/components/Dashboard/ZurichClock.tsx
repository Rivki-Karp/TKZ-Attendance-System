import { useState, useEffect, useRef } from 'react';
import { Box, Paper, Typography } from '@mui/material';
import { getServerTime } from '../../services/attendanceApi';

const TZ = 'Europe/Zurich';
const TZ_LABEL = 'Europe/Zurich';

function formatLocal(date: Date): { time: string; date: string } {
  return {
    time: date.toLocaleTimeString('en', {
      timeZone: TZ,
      hour:     '2-digit',
      minute:   '2-digit',
      second:   '2-digit',
      hour12:   false,
    }),
    date: date.toLocaleDateString('en', {
      timeZone: TZ,
      weekday:  'long',
      year:     'numeric',
      month:    'long',
      day:      'numeric',
    }),
  };
}

/**
 * Displays the live Zurich time, seeded from the server's time endpoint so that
 * the browser clock offset does not affect the displayed value.
 * Ticks locally every second after the initial sync.
 */
export default function ZurichClock() {
  const [time, setTime] = useState('--:--:--');
  const [date, setDate] = useState<string>('');
  const offsetRef = useRef(0);

  useEffect(() => {
    let intervalId: ReturnType<typeof setInterval>;

    const tick = () => {
      const adjusted = new Date(Date.now() + offsetRef.current);
      const { time: t, date: d } = formatLocal(adjusted);
      setTime(t);
      setDate(d);
    };

    getServerTime()
      .then((utc) => {
        offsetRef.current = new Date(utc).getTime() - Date.now();
      })
      .catch(() => {
        // If the server is unreachable, fall back to local clock (offset = 0).
        offsetRef.current = 0;
      })
      .finally(() => {
        tick();
        intervalId = setInterval(tick, 1000);
      });

    return () => clearInterval(intervalId);
  }, []);

  return (
    <Paper
      elevation={2}
      sx={{ borderRadius: 3, p: { xs: 3, sm: 4 }, textAlign: 'center' }}
    >
      <Typography
        variant="caption"
        color="text.secondary"
        sx={{ letterSpacing: 2, textTransform: 'uppercase' }}
      >
        Current Time · {TZ_LABEL}
      </Typography>

      <Box sx={{ my: 1 }}>
        <Typography
          variant="h2"
          fontWeight={700}
          sx={{
            fontVariantNumeric: 'tabular-nums',
            letterSpacing:      3,
            lineHeight:         1.1,
          }}
        >
          {time}
        </Typography>
      </Box>

      <Typography variant="body2" color="text.secondary">
        {date}
      </Typography>
    </Paper>
  );
}
