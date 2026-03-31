import { createBrowserRouter, Navigate } from 'react-router-dom';
import App from '../App';
import AuthGuard from '../components/Common/AuthGuard';
import RoleGuard from '../components/Common/RoleGuard';
import { ROLE_MANAGER } from '../models/user';

import LoginForm from '../components/Auth/LoginForm';
import Dashboard from '../components/Dashboard/Dashboard';
import AdminDashboard from '../components/Admin/AdminDashboard';

const router = createBrowserRouter([
  {
    path: '/',
    element: <App />,
    children: [
      { path: 'login', element: <LoginForm /> },

      {
        element: <AuthGuard />,
        children: [
          { path: 'dashboard', element: <Dashboard /> },
          {
            path: 'admin',
            element: (
              <RoleGuard allowedRoles={[ROLE_MANAGER]}>
                <AdminDashboard />
              </RoleGuard>
            ),
          },
        ],
      },

      { index: true, element: <Navigate to="/dashboard" replace /> },
      { path: '*', element: <Navigate to="/dashboard" replace /> },
    ],
  },
]);

export default router;
