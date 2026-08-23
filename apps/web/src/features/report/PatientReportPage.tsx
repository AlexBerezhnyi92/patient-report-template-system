import {
  Alert,
  Box,
  CircularProgress,
  Container,
  Stack,
  Typography,
} from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { useParams, useSearchParams } from 'react-router-dom';

import { getPatient, patientQueryKeys } from '../../api/patients';
import { getTemplate, templateQueryKeys } from '../../api/templates';
import { ReportRenderer } from './ReportRenderer';

function PageMessage({ title, message }: { title: string; message: string }) {
  return (
    <Container component="main" maxWidth="sm" sx={{ py: 10 }}>
      <Alert severity="error">
        <Typography component="h1" sx={{ fontWeight: 700 }}>
          {title}
        </Typography>
        <Typography sx={{ mt: 0.5 }}>{message}</Typography>
      </Alert>
    </Container>
  );
}

export function PatientReportPage() {
  const { clinicId, patientId } = useParams();
  const [searchParams] = useSearchParams();
  const templateId = searchParams.get('templateId');
  const routeIsComplete = Boolean(clinicId && patientId && templateId);

  const patientQuery = useQuery({
    queryKey: patientQueryKeys.detail(clinicId ?? '', patientId ?? ''),
    queryFn: () => getPatient(clinicId!, patientId!),
    enabled: routeIsComplete,
  });
  const templateQuery = useQuery({
    queryKey: templateQueryKeys.detail(clinicId ?? '', templateId ?? ''),
    queryFn: () => getTemplate(clinicId!, templateId!),
    enabled: routeIsComplete,
  });

  if (!templateId) {
    return (
      <PageMessage
        title="Template required"
        message="This report URL is missing a templateId. Open the report with a clinic-specific template link."
      />
    );
  }

  if (!clinicId || !patientId) {
    return (
      <PageMessage
        title="Report not found"
        message="The requested patient report could not be found."
      />
    );
  }

  if (patientQuery.isPending || templateQuery.isPending) {
    return (
      <Stack
        component="main"
        spacing={2}
        sx={{
          alignItems: 'center',
          justifyContent: 'center',
          minHeight: '100vh',
        }}
      >
        <CircularProgress aria-label="Loading patient report" />
        <Typography color="text.secondary">Loading patient report…</Typography>
      </Stack>
    );
  }

  if (patientQuery.isError || templateQuery.isError) {
    return (
      <PageMessage
        title="Report unavailable"
        message="The requested report could not be found or loaded. Check the report link and try again."
      />
    );
  }

  return (
    <Box component="main" sx={{ py: { xs: 0, sm: 4, md: 6 } }}>
      <Container maxWidth="lg" sx={{ px: { xs: 0, sm: 3 } }}>
        <ReportRenderer
          patient={{
            firstName: patientQuery.data.firstName,
            lastName: patientQuery.data.lastName,
          }}
          reportData={patientQuery.data.reportData}
          template={templateQuery.data.configuration}
        />
      </Container>
    </Box>
  );
}
