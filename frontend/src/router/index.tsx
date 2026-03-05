import { createBrowserRouter } from 'react-router-dom';
import App from '../App';
import Home from '../pages/Home/Home';
import MockPage from '../pages/MockPage/MockPage';
import Dashboard from '../pages/Dashboard/Dashboard';
import AttackDetails from '../pages/AttackDetails/AttackDetails';
import StartAttack from '../pages/StartAttack/StartAttack';
import CreateAgent from '../pages/CreateAgent/CreateAgent';
import Experiments from '../pages/Experiments/Experiments';
import RoleProtectedRoute from '../components/RoleProtectedRoute/RoleProtectedRoute';

export const router = createBrowserRouter([
  {
    path: '/',
    element: <App />,
    children: [
      {
        path: '/',
        element: <Home />,
      },
      {
        path: '/create-agent',
        element: (
          <RoleProtectedRoute allowedRoles={['admin', 'attacker']}>
            <CreateAgent />
          </RoleProtectedRoute>
        ),
      },
      {
        path: '/start-attack',
        element: (
          <RoleProtectedRoute allowedRoles={['admin', 'attacker']}>
            <StartAttack />
          </RoleProtectedRoute>
        ),
      },
      {
        path: '/dashboard',
        element: (
          <RoleProtectedRoute allowedRoles={['viewer', 'admin', 'attacker']}>
            <Dashboard />
          </RoleProtectedRoute>
        ),
      },
      {
        path: '/attack/:id',
        element: (
          <RoleProtectedRoute allowedRoles={['viewer', 'admin', 'attacker']}>
            <AttackDetails />
          </RoleProtectedRoute>
        ),
      },
      {
        path: '/experiments',
        element: (
          <RoleProtectedRoute allowedRoles={['viewer', 'admin', 'attacker']}>
            <Experiments />
          </RoleProtectedRoute>
        ),
      },
      {
        path: '/mock-page',
        element: (
          <RoleProtectedRoute allowedRoles={['viewer', 'admin', 'attacker']}>
            <MockPage />
          </RoleProtectedRoute>
        ),
      },
    ],
  },
]);
