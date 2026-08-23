import { createBrowserRouter } from 'react-router-dom';

import { PatientReportPage } from '../features/report/PatientReportPage';
import { TemplatesPage } from '../features/templates/TemplatesPage';
import { TemplateEditorPage } from '../features/templates/TemplateEditorPage';
import { LandingPage } from './LandingPage';

export const router = createBrowserRouter([
  { path: '/', element: <LandingPage /> },
  {
    path: '/clinics/:clinicId/templates',
    element: <TemplatesPage />,
  },
  {
    path: '/clinics/:clinicId/templates/:templateId/edit',
    element: <TemplateEditorPage />,
  },
  {
    path: '/clinics/:clinicId/patients/:patientId/report',
    element: <PatientReportPage />,
  },
]);
