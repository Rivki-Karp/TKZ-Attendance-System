import { useState } from 'react';
import {
  Alert,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  TextField,
} from '@mui/material';
import PersonAddIcon from '@mui/icons-material/PersonAdd';
import type { CreateUserRequest } from '../../models/user';
import { ROLE_EMPLOYEE, ROLE_MANAGER } from '../../models/user';
import { createUser } from '../../services/attendanceApi';

interface Props {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

type FormField = 'email' | 'password' | 'fullName' | 'username';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const FIELDS: { id: FormField; label: string; type: string; autoComplete: string }[] = [
  { id: 'fullName', label: 'Full Name',  type: 'text',     autoComplete: 'name' },
  { id: 'username', label: 'Username',   type: 'text',     autoComplete: 'username' },
  { id: 'email',    label: 'Email',      type: 'email',    autoComplete: 'off' },
  { id: 'password', label: 'Password',   type: 'password', autoComplete: 'new-password' },
];

const EMPTY: Record<FormField, string> = { fullName: '', username: '', email: '', password: '' };

export default function AddUserDialog({ open, onClose, onSuccess }: Props) {
  const [values,      setValues]      = useState<Record<FormField, string>>(EMPTY);
  const [role,        setRole]        = useState<0 | 1>(ROLE_EMPLOYEE);
  const [fieldErrors, setFieldErrors] = useState<Partial<Record<FormField, string>>>({});
  const [isLoading,   setIsLoading]   = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const handleChange = (id: FormField) => (e: React.ChangeEvent<HTMLInputElement>) => {
    setValues((prev) => ({ ...prev, [id]: e.target.value }));
    if (fieldErrors[id]) setFieldErrors((prev) => ({ ...prev, [id]: undefined }));
    if (serverError) setServerError(null);
  };

  const validate = (): boolean => {
    const errors: Partial<Record<FormField, string>> = {};
    if (!values.fullName.trim())          errors.fullName = 'Full name is required.';
    if (!values.username.trim())          errors.username = 'Username is required.';
    if (!EMAIL_RE.test(values.email))     errors.email    = 'Please enter a valid email address.';
    if (values.password.length < 6)       errors.password = 'Password must be at least 6 characters.';
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validate()) return;
    setIsLoading(true);
    setServerError(null);
    const payload: CreateUserRequest = {
      fullName: values.fullName.trim(),
      username: values.username.trim(),
      email:    values.email.trim(),
      password: values.password,
      role,
    };
    try {
      await createUser(payload);
      setValues(EMPTY);
      setRole(ROLE_EMPLOYEE);
      onSuccess();
    } catch (err: unknown) {
      const message =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message
        ?? 'Failed to create user. Please try again.';
      setServerError(message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleClose = () => {
    if (isLoading) return;
    setValues(EMPTY);
    setRole(ROLE_EMPLOYEE);
    setFieldErrors({});
    setServerError(null);
    onClose();
  };

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="xs" fullWidth>
      <DialogTitle sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        <PersonAddIcon color="primary" />
        Add New User
      </DialogTitle>

      <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 2.5, pt: '16px !important' }}>
        {serverError && <Alert severity="error">{serverError}</Alert>}

        {FIELDS.map(({ id, label, type, autoComplete }) => (
          <TextField
            key={id}
            label={label}
            type={type}
            size="small"
            autoComplete={autoComplete}
            value={values[id]}
            onChange={handleChange(id)}
            error={!!fieldErrors[id]}
            helperText={fieldErrors[id]}
            disabled={isLoading}
            fullWidth
          />
        ))}

        <FormControl size="small" fullWidth>
          <InputLabel id="role-label">Role</InputLabel>
          <Select
            labelId="role-label"
            label="Role"
            value={role}
            onChange={(e) => setRole(e.target.value as 0 | 1)}
            disabled={isLoading}
          >
            <MenuItem value={ROLE_EMPLOYEE}>Employee</MenuItem>
            <MenuItem value={ROLE_MANAGER}>Manager</MenuItem>
          </Select>
        </FormControl>
      </DialogContent>

      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button onClick={handleClose} disabled={isLoading}>
          Cancel
        </Button>
        <Button
          variant="contained"
          onClick={handleSubmit}
          disabled={isLoading}
          startIcon={isLoading ? <CircularProgress size={16} color="inherit" /> : undefined}
        >
          {isLoading ? 'Creating…' : 'Create User'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
