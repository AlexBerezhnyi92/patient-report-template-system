import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Container,
  FormControl,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  Snackbar,
  Stack,
  Typography,
  type SelectChangeEvent,
} from '@mui/material';
import { SYSTEM_NAME } from '@patient-report/shared';
import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';

import { getClinics } from '../../api/clinics';
import { getTemplates, templateQueryKeys } from '../../api/templates';
import { CreateTemplateDialog } from './CreateTemplateDialog';

const updatedDateFormatter = new Intl.DateTimeFormat('en-US', {
  dateStyle: 'medium',
});

function formatUpdatedDate(value: string): string {
  const date = new Date(value);

  return Number.isNaN(date.getTime())
    ? value
    : updatedDateFormatter.format(date);
}

export function TemplatesPage() {
  const { clinicId } = useParams();
  const navigate = useNavigate();
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const clinicsQuery = useQuery({
    queryKey: ['clinics'],
    queryFn: getClinics,
  });
  const selectedClinic = clinicsQuery.data?.find(
    (clinic) => clinic.id === clinicId,
  );
  const templatesQuery = useQuery({
    queryKey: templateQueryKeys.list(clinicId ?? ''),
    queryFn: () => getTemplates(clinicId!),
    enabled: Boolean(clinicId && selectedClinic),
  });

  function handleClinicChange(event: SelectChangeEvent<string>) {
    const nextClinicId = event.target.value;

    setCreateDialogOpen(false);
    setSuccessMessage(null);
    navigate(`/clinics/${nextClinicId}/templates`);
  }

  return (
    <Box component="main" sx={{ py: { xs: 4, md: 7 } }}>
      <Container maxWidth="md">
        <Stack spacing={4}>
          <Box>
            <Typography
              color="primary"
              sx={{ fontWeight: 700 }}
              variant="overline"
            >
              {SYSTEM_NAME}
            </Typography>
            <Typography component="h1" sx={{ mt: 0.5 }} variant="h3">
              Patient Report Templates
            </Typography>
            <Typography color="text.secondary" sx={{ mt: 1 }}>
              Manage the report templates available to one clinic at a time.
            </Typography>
          </Box>

          <Paper sx={{ p: { xs: 2.5, sm: 3 } }} variant="outlined">
            <FormControl disabled={clinicsQuery.isPending} fullWidth>
              <InputLabel id="clinic-select-label">Clinic</InputLabel>
              <Select
                label="Clinic"
                labelId="clinic-select-label"
                onChange={handleClinicChange}
                value={selectedClinic?.id ?? ''}
              >
                {clinicsQuery.data?.map((clinic) => (
                  <MenuItem key={clinic.id} value={clinic.id}>
                    {clinic.name}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            <Typography color="text.secondary" sx={{ mt: 1.5 }} variant="body2">
              Clinic selection represents tenant context for this take-home
              demo.
            </Typography>
          </Paper>

          {clinicsQuery.isPending ? (
            <Stack spacing={1.5} sx={{ alignItems: 'center', py: 5 }}>
              <CircularProgress aria-label="Loading clinics" size={32} />
              <Typography color="text.secondary">Loading clinics…</Typography>
            </Stack>
          ) : clinicsQuery.isError ? (
            <Alert severity="error">
              Clinics could not be loaded. Check the API and try again.
            </Alert>
          ) : !clinicId || !selectedClinic ? (
            <Alert severity="error">
              The selected clinic could not be found.
            </Alert>
          ) : (
            <Stack spacing={2.5}>
              <Stack
                direction={{ xs: 'column', sm: 'row' }}
                spacing={2}
                sx={{
                  alignItems: { xs: 'stretch', sm: 'center' },
                  justifyContent: 'space-between',
                }}
              >
                <Box>
                  <Typography component="h2" variant="h5">
                    Templates
                  </Typography>
                  <Typography color="text.secondary">
                    {selectedClinic.name}
                  </Typography>
                </Box>
                <Button
                  onClick={() => setCreateDialogOpen(true)}
                  variant="contained"
                >
                  Create Template
                </Button>
              </Stack>

              {templatesQuery.isPending ? (
                <Stack spacing={1.5} sx={{ alignItems: 'center', py: 5 }}>
                  <CircularProgress aria-label="Loading templates" size={32} />
                  <Typography color="text.secondary">
                    Loading templates…
                  </Typography>
                </Stack>
              ) : templatesQuery.isError ? (
                <Alert severity="error">
                  Templates for {selectedClinic.name} could not be loaded. Try
                  again.
                </Alert>
              ) : templatesQuery.data.length === 0 ? (
                <Paper sx={{ p: 4, textAlign: 'center' }} variant="outlined">
                  <Typography component="h3" variant="h6">
                    No templates yet
                  </Typography>
                  <Typography color="text.secondary" sx={{ mt: 0.5 }}>
                    Create a Base or Blank template for this clinic.
                  </Typography>
                </Paper>
              ) : (
                <Stack aria-label="Report templates" spacing={1.5}>
                  {templatesQuery.data.map((template) => (
                    <Paper
                      key={template.id}
                      sx={{ p: { xs: 2.5, sm: 3 } }}
                      variant="outlined"
                    >
                      <Typography component="h3" variant="h6">
                        {template.name}
                      </Typography>
                      <Typography color="text.secondary" variant="body2">
                        Schema v{template.schemaVersion} · Updated{' '}
                        {formatUpdatedDate(template.updatedAt)}
                      </Typography>
                      <Button
                        onClick={() =>
                          navigate(
                            `/clinics/${clinicId}/templates/${template.id}/edit`,
                          )
                        }
                        size="small"
                        sx={{ mt: 2 }}
                        variant="outlined"
                      >
                        Edit
                      </Button>
                    </Paper>
                  ))}
                </Stack>
              )}
            </Stack>
          )}
        </Stack>

        {clinicId && selectedClinic ? (
          <CreateTemplateDialog
            key={clinicId}
            clinicId={clinicId}
            onClose={() => setCreateDialogOpen(false)}
            onCreated={(template) =>
              setSuccessMessage(`Template “${template.name}” created.`)
            }
            open={createDialogOpen}
          />
        ) : null}

        <Snackbar
          autoHideDuration={5000}
          onClose={() => setSuccessMessage(null)}
          open={Boolean(successMessage)}
        >
          <Alert
            onClose={() => setSuccessMessage(null)}
            severity="success"
            variant="filled"
          >
            {successMessage}
          </Alert>
        </Snackbar>
      </Container>
    </Box>
  );
}
