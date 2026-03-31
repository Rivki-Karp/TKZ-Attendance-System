import { Box, Button, Paper, TextField, Typography } from '@mui/material';
import FileDownloadIcon from '@mui/icons-material/FileDownload';
import PersonAddIcon from '@mui/icons-material/PersonAdd';

interface FilterValues {
  employeeIdInput: string;
  fromDate: string;
  toDate: string;
}

interface Props {
  values: FilterValues;
  onChange: (field: keyof FilterValues, value: string) => void;
  onApply: () => void;
  onReset: () => void;
  onExport: () => void;
  canExport: boolean;
  onAddUser: () => void;
}

interface FieldConfig {
  key: keyof FilterValues;
  label: string;
  type: 'number' | 'date';
  placeholder?: string;
  width?: number;
}

const FILTER_FIELDS: FieldConfig[] = [
  { key: 'employeeIdInput', label: 'Employee ID', type: 'number', placeholder: 'All employees', width: 150 },
  { key: 'fromDate',        label: 'From',        type: 'date',   width: 170 },
  { key: 'toDate',          label: 'To',          type: 'date',   width: 170 },
];

export default function FilterBar({ values, onChange, onApply, onReset, onExport, canExport, onAddUser }: Props) {
  return (
    <Paper elevation={2} sx={{ p: 3, borderRadius: 3 }}>
      <Typography variant="subtitle2" fontWeight={600} color="text.secondary" mb={2}>
        Filter Records
      </Typography>

      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2, alignItems: 'flex-end' }}>
        {FILTER_FIELDS.map(({ key, label, type, placeholder, width }) => (
          <TextField
            key={key}
            label={label}
            type={type}
            size="small"
            value={values[key]}
            onChange={(e) => onChange(key, e.target.value)}
            placeholder={placeholder}
            InputLabelProps={type === 'date' ? { shrink: true } : undefined}
            inputProps={type === 'number' ? { min: 1 } : undefined}
            sx={{ width }}
          />
        ))}

        <Button variant="contained" onClick={onApply}>
          Apply
        </Button>
        <Button variant="outlined" onClick={onReset}>
          Reset
        </Button>

        <Button
          variant="contained"
          color="success"
          startIcon={<FileDownloadIcon />}
          disabled={!canExport}
          onClick={onExport}
          sx={{ ml: 'auto' }}
        >
          Export CSV
        </Button>

        <Button
          variant="contained"
          color="secondary"
          startIcon={<PersonAddIcon />}
          onClick={onAddUser}
        >
          Add User
        </Button>
      </Box>
    </Paper>
  );
}
