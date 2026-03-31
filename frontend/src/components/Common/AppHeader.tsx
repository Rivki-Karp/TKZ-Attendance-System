import { useState, useEffect } from 'react';
import { AppBar, Box, Button, Chip, Toolbar, Typography } from '@mui/material';
import AccessTimeIcon from '@mui/icons-material/AccessTime';

const TZ = 'Europe/Zurich';
const TZ_LABEL = 'Europe/Zurich';

function useLocalClock() {
  const [time, setTime] = useState('');
  useEffect(() => {
    const tick = () =>
      setTime(
        new Date().toLocaleTimeString('en', {
          timeZone: TZ,
          hour:     '2-digit',
          minute:   '2-digit',
          second:   '2-digit',
          hour12:   false,
        }),
      );
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);
  return time;
}

interface Props {
  subtitle: string;
  userName: string;
  onLogout: () => void;
  /** If provided, renders a badge Chip next to the user name */
  badge?: string;
  /** If provided, renders a "My Dashboard" button for navigating to the employee view */
  onMyDashboard?: () => void;
}

export default function AppHeader({ subtitle, userName, badge, onLogout, onMyDashboard }: Props) {
  const clock = useLocalClock();

  return (
    <AppBar position="sticky" color="inherit" elevation={1}>
      <Toolbar sx={{ justifyContent: 'space-between' }}>

        {/* Left: logo + title */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <Box
            sx={{
              width: 34, height: 34,
              bgcolor: 'primary.main',
              borderRadius: 2,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}
          >
            <AccessTimeIcon sx={{ color: 'white', fontSize: 18 }} />
          </Box>
          <Box>
            <Typography variant="subtitle2" fontWeight={700} lineHeight={1}>TKZ</Typography>
            <Typography variant="caption" color="text.secondary">{subtitle}</Typography>
          </Box>
        </Box>

        {/* Center: live clock */}
        <Box sx={{ display: { xs: 'none', md: 'flex' }, flexDirection: 'column', alignItems: 'center' }}>
          <Typography
            variant="h6"
            fontWeight={700}
            sx={{ fontVariantNumeric: 'tabular-nums', letterSpacing: 1, lineHeight: 1.1 }}
          >
            {clock}
          </Typography>
          <Typography variant="caption" color="text.secondary" sx={{ letterSpacing: 0.5 }}>
            {TZ_LABEL}
          </Typography>
        </Box>

        {/* Right: user info + logout */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Box sx={{ display: { xs: 'none', sm: 'flex' }, alignItems: 'center', gap: 1 }}>
            {badge ? (
              <>
                <Typography variant="body2" fontWeight={600}>{userName}</Typography>
                <Chip label={badge} color="primary" size="small" />
              </>
            ) : (
              <Typography variant="body2" color="text.secondary">
                Welcome,{' '}
                <Typography component="span" variant="body2" fontWeight={600} color="text.primary">
                  {userName}
                </Typography>
              </Typography>
            )}
          </Box>
          {onMyDashboard && (
            <Button variant="outlined" size="small" onClick={onMyDashboard}>My Dashboard</Button>
          )}
          <Button variant="outlined" size="small" onClick={onLogout}>Sign Out</Button>
        </Box>

      </Toolbar>
    </AppBar>
  );
}
