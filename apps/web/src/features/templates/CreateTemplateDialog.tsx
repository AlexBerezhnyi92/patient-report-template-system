import {
  Alert,
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  FormControlLabel,
  FormLabel,
  Paper,
  Radio,
  RadioGroup,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import {
  createBaseReportTemplateConfig,
  createBlankReportTemplateConfig,
} from '@patient-report/shared';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useState, type FormEvent } from 'react';

import {
  createTemplate,
  templateQueryKeys,
  type TemplateDetail,
} from '../../api/templates';

type StartingPoint = 'base' | 'blank';

interface CreateTemplateDialogProps {
  clinicId: string;
  open: boolean;
  onClose: () => void;
  onCreated: (template: TemplateDetail) => void;
}

export function CreateTemplateDialog({
  clinicId,
  open,
  onClose,
  onCreated,
}: CreateTemplateDialogProps) {
  const queryClient = useQueryClient();
  const [name, setName] = useState('');
  const [nameTouched, setNameTouched] = useState(false);
  const [startingPoint, setStartingPoint] = useState<StartingPoint>('base');

  const createMutation = useMutation({
    mutationFn: ({
      templateName,
      templateStartingPoint,
    }: {
      templateName: string;
      templateStartingPoint: StartingPoint;
    }) =>
      createTemplate(clinicId, {
        name: templateName,
        configuration:
          templateStartingPoint === 'base'
            ? createBaseReportTemplateConfig()
            : createBlankReportTemplateConfig(),
      }),
    onSuccess: async (template) => {
      await queryClient.invalidateQueries({
        queryKey: templateQueryKeys.list(clinicId),
      });
      setName('');
      setNameTouched(false);
      setStartingPoint('base');
      onClose();
      onCreated(template);
    },
  });

  const trimmedName = name.trim();
  const nameIsInvalid = nameTouched && trimmedName.length === 0;

  function handleClose() {
    if (createMutation.isPending) {
      return;
    }

    setName('');
    setNameTouched(false);
    setStartingPoint('base');
    createMutation.reset();
    onClose();
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setNameTouched(true);

    if (!trimmedName) {
      return;
    }

    createMutation.mutate({
      templateName: trimmedName,
      templateStartingPoint: startingPoint,
    });
  }

  return (
    <Dialog
      aria-labelledby="create-template-dialog-title"
      fullWidth
      maxWidth="sm"
      onClose={handleClose}
      open={open}
    >
      <Box component="form" onSubmit={handleSubmit}>
        <DialogTitle id="create-template-dialog-title">
          Create report template
        </DialogTitle>
        <DialogContent>
          <Stack spacing={3} sx={{ pt: 1 }}>
            <TextField
              autoFocus
              error={nameIsInvalid}
              fullWidth
              helperText={
                nameIsInvalid
                  ? 'Enter a template name.'
                  : 'Used internally to identify this template.'
              }
              label="Template name"
              onBlur={() => setNameTouched(true)}
              onChange={(event) => setName(event.target.value)}
              required
              value={name}
            />

            <FormControl required>
              <FormLabel id="starting-point-label">Starting point</FormLabel>
              <RadioGroup
                aria-labelledby="starting-point-label"
                name="startingPoint"
                onChange={(_, value) => {
                  if (value === 'base' || value === 'blank') {
                    setStartingPoint(value);
                  }
                }}
                value={startingPoint}
              >
                <Stack spacing={1.5} sx={{ mt: 1 }}>
                  <Paper variant="outlined">
                    <FormControlLabel
                      control={<Radio />}
                      label={
                        <Box sx={{ py: 1 }}>
                          <Typography sx={{ fontWeight: 700 }}>
                            Start from Base
                          </Typography>
                          <Typography color="text.secondary" variant="body2">
                            Starts with the recommended patient-report structure
                            and all standard sections.
                          </Typography>
                        </Box>
                      }
                      sx={{
                        alignItems: 'flex-start',
                        m: 0,
                        px: 1,
                        width: '100%',
                      }}
                      value="base"
                    />
                  </Paper>
                  <Paper variant="outlined">
                    <FormControlLabel
                      control={<Radio />}
                      label={
                        <Box sx={{ py: 1 }}>
                          <Typography sx={{ fontWeight: 700 }}>
                            Start Blank
                          </Typography>
                          <Typography color="text.secondary" variant="body2">
                            Starts with no configurable report sections.
                          </Typography>
                        </Box>
                      }
                      sx={{
                        alignItems: 'flex-start',
                        m: 0,
                        px: 1,
                        width: '100%',
                      }}
                      value="blank"
                    />
                  </Paper>
                </Stack>
              </RadioGroup>
            </FormControl>

            {createMutation.isError ? (
              <Alert severity="error">
                {createMutation.error instanceof Error
                  ? createMutation.error.message
                  : 'The template could not be created. Please try again.'}
              </Alert>
            ) : null}
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 3 }}>
          <Button disabled={createMutation.isPending} onClick={handleClose}>
            Cancel
          </Button>
          <Button
            disabled={!trimmedName || createMutation.isPending}
            type="submit"
            variant="contained"
          >
            {createMutation.isPending ? 'Creating…' : 'Create Template'}
          </Button>
        </DialogActions>
      </Box>
    </Dialog>
  );
}
