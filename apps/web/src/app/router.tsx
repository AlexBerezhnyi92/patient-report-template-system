import { createBrowserRouter } from 'react-router-dom';

import { PatientReportPage } from '../features/report/PatientReportPage';
import { LandingPage } from './LandingPage';

export const router = createBrowserRouter([
  { path: '/', element: <LandingPage /> },
  {
    path: '/clinics/:clinicId/patients/:patientId/report',
    element: <PatientReportPage />,
  },
]);
