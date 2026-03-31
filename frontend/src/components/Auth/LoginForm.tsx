import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { login } from '../../store/slices/authSlice';
import { useAppDispatch } from '../../hooks/useAppDispatch';
import { useAppSelector } from '../../hooks/useAppSelector';
import { ROLE_MANAGER, parseRoleFromToken } from '../../models/user';
import {
  Box,
  Button,
  CircularProgress,
  Alert,
  TextField,
  Typography,
  Paper,
} from '@mui/material';
import AccessTimeIcon from '@mui/icons-material/AccessTime';

interface FieldConfig {
  id: 'email' | 'password';
  label: string;
  type: string;
  autoComplete: string;
  placeholder: string;
}

const fields: FieldConfig[] = [
  {id: 'email',label: 'Email',type: 'email',autoComplete: 'email',placeholder: 'Enter your email'},
  {id: 'password',label: 'Password',type: 'password',autoComplete: 'current-password',placeholder: 'Enter your password'},
];

export default function LoginForm() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { isLoading, error } = useAppSelector((s) => s.auth);

  const [values, setValues] = useState<Record<FieldConfig['id'], string>>({email: '',password: '',});

  const handleChange = (id: FieldConfig['id']) => (e: React.ChangeEvent<HTMLInputElement>) => {
    setValues((prev) => ({ ...prev, [id]: e.target.value }));
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const result = await dispatch(login({ email: values.email, password: values.password }));
    if (login.fulfilled.match(result)) {
      const role = parseRoleFromToken(result.payload.token);
      navigate(role === ROLE_MANAGER ? '/admin' : '/dashboard', { replace: true });
    }
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #f1f5f9 0%, #dbeafe 100%)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        px: 2,
      }}
    >
      <Paper elevation={6} sx={{ width: '100%', maxWidth: 440, borderRadius: 4, p: 4 }}>
        {/* Logo / Title */}
        <Box sx={{ textAlign: 'center', mb: 4 }}>
          <Box
            sx={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: 56,
              height: 56,
              bgcolor: 'primary.main',
              borderRadius: 3,
              mb: 2,
            }}
          >
            <AccessTimeIcon sx={{ color: 'white', fontSize: 28 }} />
          </Box>
          <Typography variant="h5" fontWeight="bold" color="text.primary">
            TKZ
          </Typography>
          <Typography variant="body2" color="text.secondary" mt={0.5}>
            Time Attendance System
          </Typography>
        </Box>

        <Box component="form" onSubmit={handleSubmit} noValidate sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
          {fields.map(({ id, label, type, autoComplete, placeholder }) => (
            <TextField
              key={id}
              id={id}
              label={label}
              type={type}
              autoComplete={autoComplete}
              placeholder={placeholder}
              required
              fullWidth
              size="small"
              value={values[id]}
              onChange={handleChange(id)}
            />
          ))}

          {error && (
            <Alert severity="error" role="alert">
              {error}
            </Alert>
          )}

          <Button
            type="submit"
            variant="contained"
            fullWidth
            disabled={isLoading}
            size="large"
            sx={{ mt: 0.5, borderRadius: 2, fontWeight: 600, textTransform: 'none' }}
            startIcon={isLoading ? <CircularProgress size={18} color="inherit" /> : null}
          >
            {isLoading ? 'Signing in…' : 'Sign In'}
          </Button>
        </Box>
      </Paper>
    </Box>
  );
}
