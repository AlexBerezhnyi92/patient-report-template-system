import {
  Box,
  Chip,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material';
import type { PatientReportData } from '@patient-report/shared';

import { EmptySectionState, ReportSection } from './ReportSection';

type Props = {
  accentColor: string;
  data: PatientReportData['healthDeepDive'];
  title: string;
};
type HealthArea = PatientReportData['healthDeepDive'][number];

const statusLabels = {
  atRisk: 'At Risk',
  needsAttention: 'Needs Attention',
  optimal: 'Optimal',
} as const;
const classificationLabels = {
  abnormal: 'Abnormal',
  inRange: 'In Range',
  optimal: 'Optimal',
} as const;

const statusStyles = {
  atRisk: {
    backgroundColor: '#FFF1F2',
    borderColor: '#FECDD3',
    color: '#B42318',
  },
  needsAttention: {
    backgroundColor: '#FFFAEB',
    borderColor: '#FEDF89',
    color: '#B54708',
  },
  optimal: {
    backgroundColor: '#ECFDF3',
    borderColor: '#ABEFC6',
    color: '#027A48',
  },
} satisfies Record<
  HealthArea['status'],
  { backgroundColor: string; borderColor: string; color: string }
>;

const classificationColors = {
  abnormal: '#B42318',
  inRange: '#0F766E',
  optimal: '#027A48',
} satisfies Record<HealthArea['biomarkers'][number]['classification'], string>;

function deriveCounts(biomarkers: HealthArea['biomarkers']) {
  return biomarkers.reduce(
    (counts, biomarker) => ({
      ...counts,
      [biomarker.classification]: counts[biomarker.classification] + 1,
    }),
    { abnormal: 0, inRange: 0, optimal: 0 },
  );
}

export function HealthDeepDiveSection({ accentColor, data, title }: Props) {
  return (
    <ReportSection
      accentColor={accentColor}
      blockType="healthDeepDive"
      title={title}
    >
      {data.length === 0 ? (
        <EmptySectionState />
      ) : (
        <Stack spacing={3}>
          {data.map((area) => {
            const counts = deriveCounts(area.biomarkers);
            return (
              <Paper
                key={area.id}
                component="article"
                elevation={0}
                sx={{
                  border: '1px solid',
                  borderColor: 'divider',
                  borderRadius: 2,
                  overflow: 'hidden',
                }}
              >
                <Box sx={{ p: 2.5 }}>
                  <Stack
                    direction={{ xs: 'column', sm: 'row' }}
                    spacing={1}
                    sx={{
                      alignItems: { xs: 'flex-start', sm: 'center' },
                      justifyContent: 'space-between',
                    }}
                  >
                    <Typography component="h3" variant="h6">
                      {area.title}
                    </Typography>
                    <Chip
                      label={statusLabels[area.status]}
                      size="small"
                      variant="outlined"
                      sx={{
                        ...statusStyles[area.status],
                        fontWeight: 700,
                      }}
                    />
                  </Stack>
                  <Typography
                    color="text.secondary"
                    sx={{ lineHeight: 1.65, mt: 1 }}
                  >
                    {area.summary}
                  </Typography>
                  <Stack
                    aria-label={`Biomarker counts for ${area.title}`}
                    direction="row"
                    sx={{ flexWrap: 'wrap', gap: 1, mt: 2 }}
                  >
                    <Chip
                      label={`Abnormal: ${counts.abnormal}`}
                      size="small"
                      variant="outlined"
                    />
                    <Chip
                      label={`In Range: ${counts.inRange}`}
                      size="small"
                      variant="outlined"
                    />
                    <Chip
                      label={`Optimal: ${counts.optimal}`}
                      size="small"
                      variant="outlined"
                    />
                  </Stack>
                </Box>
                <TableContainer>
                  <Table
                    aria-label={`Biomarkers for ${area.title}`}
                    size="small"
                  >
                    <TableHead>
                      <TableRow>
                        <TableCell>Biomarker</TableCell>
                        <TableCell>Value</TableCell>
                        <TableCell>Reference range</TableCell>
                        <TableCell>Optimal range</TableCell>
                        <TableCell>Date</TableCell>
                        <TableCell>Status</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {area.biomarkers.map((biomarker) => (
                        <TableRow key={biomarker.id}>
                          <TableCell component="th" scope="row">
                            <Typography
                              sx={{ fontWeight: 600 }}
                              variant="body2"
                            >
                              {biomarker.name}
                            </Typography>
                            <Typography
                              color="text.secondary"
                              variant="caption"
                            >
                              {biomarker.relevancy} relevance
                            </Typography>
                          </TableCell>
                          <TableCell>
                            <Typography
                              component="span"
                              sx={{
                                color:
                                  classificationColors[
                                    biomarker.classification
                                  ],
                                fontWeight: 700,
                              }}
                              variant="body2"
                            >
                              {biomarker.value}
                            </Typography>
                          </TableCell>
                          <TableCell>{biomarker.referenceRange}</TableCell>
                          <TableCell>{biomarker.optimalRange}</TableCell>
                          <TableCell>{biomarker.date}</TableCell>
                          <TableCell>
                            <Typography
                              component="span"
                              sx={{
                                color:
                                  classificationColors[
                                    biomarker.classification
                                  ],
                                fontWeight: 700,
                              }}
                              variant="body2"
                            >
                              {classificationLabels[biomarker.classification]}
                            </Typography>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              </Paper>
            );
          })}
        </Stack>
      )}
    </ReportSection>
  );
}
