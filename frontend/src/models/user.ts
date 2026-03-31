// ─── Auth models ──────────────────────────────────────────────────────────────

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  userId: number;
  username: string;
  fullName: string;
  token: string;
}

export const ROLE_EMPLOYEE = 0 as const;
export const ROLE_MANAGER  = 1 as const;
export type Role = typeof ROLE_EMPLOYEE | typeof ROLE_MANAGER;
export type UserRole = Role;

/** Stored in Redux without the token (token lives in localStorage). */
export type AuthUser = Omit<LoginResponse, 'token'> & { role: Role };

export interface CreateUserRequest {
  fullName: string;
  username: string;
  email:    string;
  password: string;
  role:     Role;
}

/** Decodes the JWT payload and extracts the role claim (0 = Employee, 1 = Manager). */
export function parseRoleFromToken(token: string): Role {
  try {
    const base64  = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    const payload = JSON.parse(atob(base64));
    const claim   =
      payload['http://schemas.microsoft.com/ws/2008/06/identity/claims/role'] ??
      payload['role'] ??
      payload['Role'];
    return claim === 'Manager' || claim === 'Admin' || Number(claim) === ROLE_MANAGER ? ROLE_MANAGER : ROLE_EMPLOYEE;
  } catch (e) {
    console.error('[parseRoleFromToken] failed to parse token:', e);
    return ROLE_EMPLOYEE;
  }
}
