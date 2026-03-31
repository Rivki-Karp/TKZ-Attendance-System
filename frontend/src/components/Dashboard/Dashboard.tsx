import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AppBar,
  Box,
  Button,
  Container,
  Stack,
  Toolbar,
  Typography,
} from '@mui/material';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import { logout } from '../../store/slices/authSlice';
import { attendanceApi } from '../../store/api/attendanceApi';
import { useAppDispatch } from '../../hooks/useAppDispatch';
import { useAppSelector } from '../../hooks/useAppSelector';
import { getServerTime } from '../../services/attendanceApi';
import ClockToggle from './ClockToggle';
import AttendanceHistory from './AttendanceHistory';

const TZ = 'Europe/Zurich';

function HeaderClock() {
  const [time, setTime] = useState('--:--:--');
  const offsetRef = useRef(0);

  useEffect(() => {
    let id: ReturnType<typeof setInterval>;
    const tick = () => {
      const now = new Date(Date.now() + offsetRef.current);
      setTime(now.toLocaleTimeString('en', { timeZone: TZ, hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false }));
    };
    getServerTime()
      .then((utc) => { offsetRef.current = new Date(utc).getTime() - Date.now(); })
      .catch(() => { offsetRef.current = 0; })
      .finally(() => { tick(); id = setInterval(tick, 1000); });
    return () => clearInterval(id);
  }, []);

  return (
    <Box textAlign="center">
      <Typography variant="h6" fontWeight={700} lineHeight={1} sx={{ letterSpacing: 2, fontVariantNumeric: 'tabular-nums' }}>
        {time}
      </Typography>
      <Typography variant="caption" color="text.disabled" letterSpacing={1}>
        {TZ}
      </Typography>
    </Box>
  );
}

export default function Dashboard() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const user     = useAppSelector((s) => s.auth.user);

  const handleLogout = () => {
    dispatch(attendanceApi.util.resetApiState());
    dispatch(logout());
    navigate('/login', { replace: true });
  };

  return (
    <Box minHeight="100vh" bgcolor="grey.50">

      {/* ── Top navigation bar ── */}
      <AppBar position="sticky" color="inherit" elevation={0} sx={{ borderBottom: 1, borderColor: 'divider' }}>
        <Container maxWidth="md">
          <Toolbar disableGutters sx={{ justifyContent: 'space-between' }}>

            {/* Left: logo */}
            <Stack direction="row" alignItems="center" spacing={1.5} sx={{ flex: 1 }}>
              <Box
                sx={{
                  width: 32, height: 32,
                  bgcolor: 'primary.main',
                  borderRadius: 1.5,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}
              >
                <AccessTimeIcon sx={{ color: 'white', fontSize: 18 }} />
              </Box>
              <Box>
                <Typography variant="body2" fontWeight={700} lineHeight={1}>TKZ</Typography>
                <Typography variant="caption" color="text.disabled">Time Attendance</Typography>
              </Box>
            </Stack>

            {/* Center: clock */}
            <Box sx={{ flex: 1, display: 'flex', justifyContent: 'center' }}>
              <HeaderClock />
            </Box>

            {/* Right: welcome + sign out */}
            <Stack direction="row" alignItems="center" justifyContent="flex-end" spacing={2} sx={{ flex: 1 }}>
              <Typography variant="body2" color="text.secondary" sx={{ display: { xs: 'none', sm: 'block' } }}>
                Welcome,{' '}
                <Box component="span" fontWeight={600} color="text.primary">{user?.fullName}</Box>
              </Typography>
              <Button variant="outlined" size="small" color="inherit" onClick={handleLogout} sx={{ whiteSpace: 'nowrap' }}>
                Sign Out
              </Button>
            </Stack>

          </Toolbar>
        </Container>
      </AppBar>

      {/* ── Main content ── */}
      <Container maxWidth="md">
        <Stack spacing={3} py={4}>
          <ClockToggle />
          <AttendanceHistory />
        </Stack>
      </Container>

    </Box>
  );
}
