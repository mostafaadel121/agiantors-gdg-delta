import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import PatientsPage from './pages/PatientsPage';
import PatientDetailsPage from './pages/PatientDetailsPage';
import PatientFormPage from './pages/PatientFormPage';
import PrescriptionsPage from './pages/PrescriptionsPage';
import AppointmentsPage from './pages/AppointmentsPage';
import MedicationsPage from './pages/MedicationsPage';
import NotificationsPage from './pages/NotificationsPage';
import AdminPage from './pages/AdminPage';
import SettingsPage from './pages/SettingsPage';
import type { ReactNode } from 'react';

interface RouteConfig {
  name: string;
  path: string;
  element: ReactNode;
  visible?: boolean;
}

const routes: RouteConfig[] = [
  {
    name: 'Login',
    path: '/login',
    element: <LoginPage />,
    visible: false
  },
  {
    name: 'Dashboard',
    path: '/',
    element: <DashboardPage />
  },
  {
    name: 'Dashboard',
    path: '/dashboard',
    element: <DashboardPage />
  },
  {
    name: 'Patients',
    path: '/patients',
    element: <PatientsPage />
  },
  {
    name: 'Patient Details',
    path: '/patients/:id',
    element: <PatientDetailsPage />,
    visible: false
  },
  {
    name: 'Patient Form',
    path: '/patients/:id/edit',
    element: <PatientFormPage />,
    visible: false
  },
  {
    name: 'Prescriptions',
    path: '/prescriptions',
    element: <PrescriptionsPage />
  },
  {
    name: 'Appointments',
    path: '/appointments',
    element: <AppointmentsPage />
  },
  {
    name: 'Medications',
    path: '/medications',
    element: <MedicationsPage />
  },
  {
    name: 'Notifications',
    path: '/notifications',
    element: <NotificationsPage />
  },
  {
    name: 'Admin',
    path: '/admin',
    element: <AdminPage />
  },
  {
    name: 'Settings',
    path: '/settings',
    element: <SettingsPage />
  }
];

export default routes;
