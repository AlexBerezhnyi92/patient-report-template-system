import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Container,
  FormControlLabel,
  Paper,
  Snackbar,
  Stack,
  Switch,
  TextField,
  Typography,
} from '@mui/material';
import {
  reportTemplateWriteRequestSchema,
  SYSTEM_NAME,
  type ReportTemplateWriteRequest,
} from '@patient-report/shared';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useMemo, useState, type FormEvent } from 'react';
import { useNavigate, useParams } from 'react-router-dom';

import { getPatient, getPatients, patientQueryKeys } from '../../api/patients';
import {
  getTemplate,
  templateQueryKeys,
  updateTemplate,
  type TemplateDetail,
} from '../../api/templates';
import { ReportRenderer } from '../report/ReportRenderer';

type EditorDraft = ReportTemplateWriteRequest;

type FieldErrors = {
  name?: string;
  reportTitle?: string;
  accentColor?: string;
  blockTitles: Record<number, string>;
  form?: string;
};

function createDraft(template: TemplateDetail): EditorDraft {
  return {
    name: template.name,
    configuration: structuredClone(template.configuration),
  };
}

function draftFingerprint(draft: EditorDraft): string {
  return JSON.stringify(draft);
}

function getFieldErrors(draft: EditorDraft): FieldErrors {
  const result = reportTemplateWriteRequestSchema.safeParse(draft);
  const errors: FieldErrors = { blockTitles: {} };

  if (result.success) {
    return errors;
  }

  for (const issue of result.error.issues) {
    const path = issue.path;

    if (path[0] === 'name') {
      errors.name = 'Enter a template name.';
    } else if (
      path[0] === 'configuration' &&
      path[1] === 'theme' &&
      path[2] === 'reportTitle'
    ) {
      errors.reportTitle = 'Enter a patient-facing report title.';
    } else if (
      path[0] === 'configuration' &&
      path[1] === 'theme' &&
      path[2] === 'accentColor'
    ) {
      errors.accentColor = 'Choose a valid six-digit hex color.';
    } else if (
      path[0] === 'configuration' &&
      path[1] === 'blocks' &&
      typeof path[2] === 'number' &&
      path[3] === 'title'
    ) {
      errors.blockTitles[path[2]] = 'Enter a section title.';
    } else {
      errors.form ??= issue.message;
    }
  }

  return errors;
}

function EditorUnavailable() {
  return (
    <Container component="main" maxWidth="sm" sx={{ py: 10 }}>
      <Alert severity="error">
        <Typography component="h1" sx={{ fontWeight: 700 }}>
          Template editor unavailable
        </Typography>
        <Typography sx={{ mt: 0.5 }}>
          The requested template could not be found or loaded. Check the link
          and try again.
        </Typography>
      </Alert>
    </Container>
  );
}

function TemplateEditor({
  clinicId,
  template,
}: {
  clinicId: string;
  template: TemplateDetail;
}) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [draft, setDraft] = useState<EditorDraft>(() => createDraft(template));
  const [baseline, setBaseline] = useState<EditorDraft>(() =>
    createDraft(template),
  );
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const fieldErrors = useMemo(() => getFieldErrors(draft), [draft]);
  const validation = useMemo(
    () => reportTemplateWriteRequestSchema.safeParse(draft),
    [draft],
  );
  const isDirty = draftFingerprint(draft) !== draftFingerprint(baseline);

  const patientsQuery = useQuery({
    queryKey: patientQueryKeys.list(clinicId),
    queryFn: () => getPatients(clinicId),
  });
  const previewPatientId = patientsQuery.data?.[0]?.id;
  const previewPatientQuery = useQuery({
    queryKey: patientQueryKeys.detail(clinicId, previewPatientId ?? ''),
    queryFn: () => getPatient(clinicId, previewPatientId!),
    enabled: Boolean(previewPatientId),
  });

  const updateMutation = useMutation({
    mutationFn: (request: EditorDraft) =>
      updateTemplate(clinicId, template.id, request),
    onSuccess: async (savedTemplate) => {
      const savedDraft = createDraft(savedTemplate);

      queryClient.setQueryData(
        templateQueryKeys.detail(clinicId, template.id),
        savedTemplate,
      );
      setDraft(savedDraft);
      setBaseline(structuredClone(savedDraft));
      setSuccessMessage('Template changes saved.');
      await queryClient.invalidateQueries({
        queryKey: templateQueryKeys.list(clinicId),
      });
    },
  });

  function updateTheme(property: 'reportTitle' | 'accentColor', value: string) {
    setDraft((current) => ({
      ...current,
      configuration: {
        ...current.configuration,
        theme: { ...current.configuration.theme, [property]: value },
      },
    }));
  }

  function updateBlock(
    index: number,
    changes: Partial<EditorDraft['configuration']['blocks'][number]>,
  ) {
    setDraft((current) => ({
      ...current,
      configuration: {
        ...current.configuration,
        blocks: current.configuration.blocks.map((block, blockIndex) =>
          blockIndex === index ? { ...block, ...changes } : block,
        ),
      },
    }));
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const result = reportTemplateWriteRequestSchema.safeParse(draft);

    if (!result.success || !isDirty) {
      return;
    }

    updateMutation.mutate(result.data);
  }

  return (
    <Box component="main" sx={{ py: { xs: 3, md: 5 } }}>
      <Container maxWidth={false} sx={{ maxWidth: 1600 }}>
        <Box component="form" noValidate onSubmit={handleSubmit}>
          <Stack spacing={3}>
            <Stack
              direction={{ xs: 'column', sm: 'row' }}
              spacing={2}
              sx={{
                alignItems: { xs: 'stretch', sm: 'center' },
                justifyContent: 'space-between',
              }}
            >
              <Box>
                <Typography
                  color="primary"
                  sx={{ fontWeight: 700 }}
                  variant="overline"
                >
                  {SYSTEM_NAME}
                </Typography>
                <Typography component="h1" variant="h3">
                  Template Editor
                </Typography>
                <Button
                  onClick={() => navigate(`/clinics/${clinicId}/templates`)}
                  sx={{ mt: 1, px: 0 }}
                >
                  ← Back to templates
                </Button>
              </Box>
              <Button
                disabled={
                  !isDirty || !validation.success || updateMutation.isPending
                }
                size="large"
                type="submit"
                variant="contained"
              >
                {updateMutation.isPending ? 'Saving…' : 'Save Changes'}
              </Button>
            </Stack>

            {updateMutation.isError ? (
              <Alert severity="error">
                {updateMutation.error instanceof Error
                  ? updateMutation.error.message
                  : 'The template could not be saved. Please try again.'}
              </Alert>
            ) : null}
            {fieldErrors.form ? (
              <Alert severity="error">{fieldErrors.form}</Alert>
            ) : null}

            <Box
              sx={{
                display: 'grid',
                gap: 3,
                gridTemplateColumns: {
                  xs: '1fr',
                  md: 'minmax(300px, 2fr) minmax(0, 3fr)',
                },
              }}
            >
              <Paper
                component="section"
                sx={{ alignSelf: 'start', p: { xs: 2.5, sm: 3 } }}
                variant="outlined"
              >
                <Typography component="h2" variant="h5">
                  Settings
                </Typography>
                <Stack spacing={3} sx={{ mt: 3 }}>
                  <TextField
                    error={Boolean(fieldErrors.name)}
                    helperText={
                      fieldErrors.name ??
                      'Internal name shown on the templates page.'
                    }
                    label="Template name"
                    onChange={(event) =>
                      setDraft((current) => ({
                        ...current,
                        name: event.target.value,
                      }))
                    }
                    required
                    value={draft.name}
                  />
                  <TextField
                    error={Boolean(fieldErrors.reportTitle)}
                    helperText={
                      fieldErrors.reportTitle ??
                      'Patient-facing title shown in the report header.'
                    }
                    label="Report title"
                    onChange={(event) =>
                      updateTheme('reportTitle', event.target.value)
                    }
                    required
                    value={draft.configuration.theme.reportTitle}
                  />
                  <TextField
                    error={Boolean(fieldErrors.accentColor)}
                    helperText={
                      fieldErrors.accentColor ??
                      draft.configuration.theme.accentColor.toUpperCase()
                    }
                    label="Accent color"
                    onChange={(event) =>
                      updateTheme(
                        'accentColor',
                        event.target.value.toUpperCase(),
                      )
                    }
                    slotProps={{ inputLabel: { shrink: true } }}
                    type="color"
                    value={draft.configuration.theme.accentColor}
                  />

                  <Box component="section">
                    <Typography component="h3" variant="h6">
                      Sections
                    </Typography>
                    {draft.configuration.blocks.length === 0 ? (
                      <Alert severity="info" sx={{ mt: 2 }}>
                        This template has no configurable sections.
                      </Alert>
                    ) : (
                      <Stack spacing={2} sx={{ mt: 2 }}>
                        {draft.configuration.blocks.map((block, index) => (
                          <Paper
                            key={block.id}
                            sx={{ p: 2 }}
                            variant="outlined"
                          >
                            <Stack spacing={1.5}>
                              <FormControlLabel
                                control={
                                  <Switch
                                    checked={block.visible}
                                    onChange={(event) =>
                                      updateBlock(index, {
                                        visible: event.target.checked,
                                      })
                                    }
                                  />
                                }
                                label={`${block.title || 'Untitled section'} visible`}
                                labelPlacement="start"
                                sx={{
                                  justifyContent: 'space-between',
                                  ml: 0,
                                }}
                              />
                              <TextField
                                error={Boolean(fieldErrors.blockTitles[index])}
                                fullWidth
                                helperText={fieldErrors.blockTitles[index]}
                                label={`${block.type} section title`}
                                onChange={(event) =>
                                  updateBlock(index, {
                                    title: event.target.value,
                                  })
                                }
                                required
                                value={block.title}
                              />
                            </Stack>
                          </Paper>
                        ))}
                      </Stack>
                    )}
                  </Box>
                </Stack>
              </Paper>

              <Paper
                component="section"
                sx={{ bgcolor: 'grey.100', p: { xs: 1.5, sm: 2.5 } }}
                variant="outlined"
              >
                <Typography component="h2" sx={{ mb: 2 }} variant="h5">
                  Live Preview
                </Typography>
                {patientsQuery.isPending ||
                (previewPatientId && previewPatientQuery.isPending) ? (
                  <Stack
                    spacing={1.5}
                    sx={{
                      alignItems: 'center',
                      justifyContent: 'center',
                      py: 8,
                    }}
                  >
                    <CircularProgress
                      aria-label="Loading preview patient"
                      size={32}
                    />
                    <Typography color="text.secondary">
                      Loading preview…
                    </Typography>
                  </Stack>
                ) : patientsQuery.isError ||
                  !previewPatientId ||
                  previewPatientQuery.isError ||
                  !previewPatientQuery.data ? (
                  <Alert severity="info">
                    <Typography sx={{ fontWeight: 700 }}>
                      Preview unavailable
                    </Typography>
                    <Typography>
                      No clinic patient data is available for this preview. You
                      can still edit and save the template.
                    </Typography>
                  </Alert>
                ) : (
                  <Box
                    aria-label="Patient report live preview"
                    role="region"
                    sx={{
                      maxHeight: { md: 'calc(100vh - 230px)' },
                      overflow: { md: 'auto' },
                    }}
                  >
                    <ReportRenderer
                      patient={{
                        firstName: previewPatientQuery.data.firstName,
                        lastName: previewPatientQuery.data.lastName,
                      }}
                      reportData={previewPatientQuery.data.reportData}
                      template={draft.configuration}
                    />
                  </Box>
                )}
              </Paper>
            </Box>
          </Stack>
        </Box>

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

export function TemplateEditorPage() {
  const { clinicId, templateId } = useParams();
  const routeIsComplete = Boolean(clinicId && templateId);
  const templateQuery = useQuery({
    queryKey: templateQueryKeys.detail(clinicId ?? '', templateId ?? ''),
    queryFn: () => getTemplate(clinicId!, templateId!),
    enabled: routeIsComplete,
  });

  if (!routeIsComplete) {
    return <EditorUnavailable />;
  }

  if (templateQuery.isPending) {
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
        <CircularProgress aria-label="Loading template editor" />
        <Typography color="text.secondary">Loading template editor…</Typography>
      </Stack>
    );
  }

  if (templateQuery.isError) {
    return <EditorUnavailable />;
  }

  return (
    <TemplateEditor
      clinicId={clinicId!}
      key={`${clinicId}:${templateId}`}
      template={templateQuery.data}
    />
  );
}
