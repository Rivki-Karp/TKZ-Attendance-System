// ─── Attendance models ────────────────────────────────────────────────────────

/** Mirrors AttendanceRecordDto from the backend. */
export interface AttendanceRecord {
  id: number;
  userId: number;
  /** ISO 8601 UTC string */
  clockIn: string;
  /** ISO 8601 UTC string, or null for an open session */
  clockOut: string | null;
  /** .NET TimeSpan serialised as "HH:mm:ss.fffffff", or null */
  duration: string | null;
}

/** Mirrors ClockActionResultDto from the backend. */
export interface ClockActionResult {
  success: boolean;
  message: string;
  record: AttendanceRecord | null;
}

/** Mirrors AdminAttendanceRecordDto from the backend. */
export interface AdminAttendanceRecord {
  id:               number;
  userId:           number;
  employeeFullName: string;
  employeeEmail:    string;
  clockIn:          string;
  clockOut:         string | null;
  duration:         string | null;
  status:           string;
}

export interface AdminAttendanceQuery {
  page:        number;
  pageSize:    number;
  employeeId?: number;
  fromDate?:   string;
  toDate?:     string;
}
