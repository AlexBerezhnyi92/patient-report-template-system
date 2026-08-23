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
  data: PatientReportData['goals'];
  title: string;
};

export function GoalsSection({ accentColor, data, title }: Props) {
  return (
    <ReportSection accentColor={accentColor} blockType="goals" title={title}>
      {data.length === 0 ? (
        <EmptySectionState />
      ) : (
        <Stack spacing={3}>
          {data.map((goal) => (
            <Paper
              key={goal.id}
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
                <Typography component="h3" variant="h6">
                  {goal.title}
                </Typography>
                <Stack
                  direction="row"
                  sx={{ flexWrap: 'wrap', gap: 1, mt: 1.5 }}
                >
                  {goal.domains.map((domain) => (
                    <Chip
                      key={domain}
                      label={domain}
                      size="small"
                      sx={{ bgcolor: `${accentColor}12`, color: accentColor }}
                    />
                  ))}
                  <Chip
                    label={`${goal.timeframeWeeks} week timeframe`}
                    size="small"
                    variant="outlined"
                  />
                </Stack>
              </Box>
              <TableContainer>
                <Table
                  aria-label={`Measurements for ${goal.title}`}
                  size="small"
                >
                  <TableHead>
                    <TableRow>
                      <TableCell>Measurement</TableCell>
                      <TableCell>Current</TableCell>
                      <TableCell>Target</TableCell>
                      <TableCell>Timeframe</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {goal.measurements.map((measurement) => (
                      <TableRow key={`${goal.id}-${measurement.label}`}>
                        <TableCell component="th" scope="row">
                          {measurement.label}
                        </TableCell>
                        <TableCell>{measurement.current}</TableCell>
                        <TableCell>{measurement.target}</TableCell>
                        <TableCell>
                          {measurement.timeframeWeeks} weeks
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </Paper>
          ))}
        </Stack>
      )}
    </ReportSection>
  );
}
