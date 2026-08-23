import { fireEvent, render, screen, within } from '@testing-library/react';
import {
  createBaseReportTemplateConfig,
  createBlankReportTemplateConfig,
  type PatientReportData,
  type ReportTemplateConfig,
  type ReportTemplateWriteRequest,
} from '@patient-report/shared';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { createMemoryRouter, RouterProvider } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { TemplateEditorPage } from './TemplateEditorPage';

const clinicId = '10000000-0000-4000-8000-000000000001';
const templateId = '30000000-0000-4000-8000-000000000001';
const patientId = '20000000-0000-4000-8000-000000000001';
const timestamp = '2026-08-23T12:00:00.000Z';

const reportData = {
  assessment: {
    assessmentDate: '2026-08-01',
    generatedDate: '2026-08-02',
    preparedBy: 'Dr. Avery Morgan',
  },
  healthStatus: { summary: 'Overall health is stable.' },
  story: [
    {
      id: 'story-energy',
      title: 'Improve energy',
      description: 'Afternoon energy is inconsistent.',
    },
  ],
  goals: [],
  plan: { nutrition: [], lifestyle: [], medications: [] },
  orders: { labs: [], referrals: [], imaging: [] },
  timeline: [],
  coach: [],
  healthDeepDive: [],
} satisfies PatientReportData;

interface TemplatePayload {
  id: string;
  clinicId: string;
  name: string;
  schemaVersion: number;
  configuration: ReportTemplateConfig;
  createdAt: string;
  updatedAt: string;
}

interface CapturedUpdate {
  url: string;
  request: Record<string, unknown>;
}

let templatePayload: TemplatePayload;
let capturedUpdates: CapturedUpdate[];
let putStatus: number;
let patientsAvailable: boolean;
let fetchMock: ReturnType<typeof vi.fn<typeof fetch>>;

function jsonResponse(payload: unknown, status = 200): Response {
  return new Response(JSON.stringify(payload), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

function getRequestUrl(input: RequestInfo | URL): URL {
  if (typeof input === 'string') {
    return new URL(input);
  }

  return input instanceof URL ? input : new URL(input.url);
}

function renderEditor(routeClinicId = clinicId, routeTemplateId = templateId) {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  });
  const router = createMemoryRouter(
    [
      {
        path: '/clinics/:clinicId/templates/:templateId/edit',
        element: <TemplateEditorPage />,
      },
    ],
    {
      initialEntries: [
        `/clinics/${routeClinicId}/templates/${routeTemplateId}/edit`,
      ],
    },
  );

  render(
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>,
  );

  return { queryClient, router };
}

function preview() {
  return screen.getByRole('region', { name: 'Patient report live preview' });
}

function textField(name: string) {
  return screen.getByRole('textbox', { name });
}

async function loadEditor() {
  renderEditor();
  await screen.findByDisplayValue('Comprehensive Health Report');
  await screen.findByRole('region', { name: 'Patient report live preview' });
  await within(preview()).findByText('Daniel Carter');
}

beforeEach(() => {
  templatePayload = {
    id: templateId,
    clinicId,
    name: 'Comprehensive Health Report',
    schemaVersion: 1,
    configuration: createBaseReportTemplateConfig(),
    createdAt: timestamp,
    updatedAt: timestamp,
  };
  capturedUpdates = [];
  putStatus = 200;
  patientsAvailable = true;
  fetchMock = vi.fn<typeof fetch>();
  vi.stubGlobal('fetch', fetchMock);

  fetchMock.mockImplementation(async (input, init) => {
    const url = getRequestUrl(input);

    if (url.pathname === `/clinics/${clinicId}/templates/${templateId}`) {
      if (init?.method === 'PUT') {
        const request = JSON.parse(String(init.body)) as Record<
          string,
          unknown
        >;
        capturedUpdates.push({ url: url.pathname, request });

        if (putStatus !== 200) {
          return jsonResponse(
            { message: 'Template could not be saved.' },
            putStatus,
          );
        }

        templatePayload = {
          ...templatePayload,
          name: String(request.name),
          configuration: (request as unknown as ReportTemplateWriteRequest)
            .configuration,
          updatedAt: '2026-08-23T13:00:00.000Z',
        };
      }

      return jsonResponse(templatePayload);
    }

    if (url.pathname === `/clinics/${clinicId}/patients`) {
      return jsonResponse(
        patientsAvailable
          ? [{ id: patientId, firstName: 'Daniel', lastName: 'Carter' }]
          : [],
      );
    }

    if (url.pathname === `/clinics/${clinicId}/patients/${patientId}`) {
      return jsonResponse({
        id: patientId,
        clinicId,
        firstName: 'Daniel',
        lastName: 'Carter',
        reportData,
      });
    }

    if (url.pathname === `/clinics/${clinicId}/templates`) {
      return jsonResponse([]);
    }

    return jsonResponse({ message: 'Not found' }, 404);
  });
});

describe('TemplateEditorPage', () => {
  it('loads template detail into local editor fields with Save initially disabled', async () => {
    await loadEditor();

    expect(textField('Template name')).toHaveValue(
      'Comprehensive Health Report',
    );
    expect(textField('Report title')).toHaveValue('Patient Health Report');
    expect(screen.getByRole('button', { name: 'Save Changes' })).toBeDisabled();
  });

  it('updates the report title and section title in the live preview immediately', async () => {
    await loadEditor();

    fireEvent.change(textField('Report title'), {
      target: { value: "Daniel's Personalized Health Plan" },
    });
    fireEvent.change(textField('healthStatus section title'), {
      target: { value: 'Current Health Overview' },
    });

    expect(
      within(preview()).getByRole('heading', {
        name: "Daniel's Personalized Health Plan",
      }),
    ).toBeInTheDocument();
    expect(
      within(preview()).getByRole('heading', {
        name: 'Current Health Overview',
      }),
    ).toBeInTheDocument();
    expect(
      within(preview()).queryByRole('heading', { name: 'Health Status' }),
    ).not.toBeInTheDocument();
  });

  it('hides and restores a section in the live preview', async () => {
    await loadEditor();
    const visibilitySwitch = screen.getByRole('switch', {
      name: 'Your Story visible',
    });

    expect(
      within(preview()).getByRole('heading', { name: 'Your Story' }),
    ).toBeInTheDocument();
    fireEvent.click(visibilitySwitch);
    expect(
      within(preview()).queryByRole('heading', { name: 'Your Story' }),
    ).not.toBeInTheDocument();
    fireEvent.click(visibilitySwitch);
    expect(
      within(preview()).getByRole('heading', { name: 'Your Story' }),
    ).toBeInTheDocument();
  });

  it('updates preview branding when the accent color changes', async () => {
    await loadEditor();

    fireEvent.change(screen.getByLabelText('Accent color'), {
      target: { value: '#8b5cf6' },
    });

    expect(
      within(preview())
        .getByText('Daniel Carter')
        .closest('[data-report-accent-color]'),
    ).toHaveAttribute('data-report-accent-color', '#8B5CF6');
  });

  it('enables Save after editing and sends only the tenant-scoped write payload', async () => {
    await loadEditor();
    const saveButton = screen.getByRole('button', { name: 'Save Changes' });

    fireEvent.change(textField('Template name'), {
      target: { value: '  Updated Internal Name  ' },
    });
    expect(saveButton).toBeEnabled();
    fireEvent.click(saveButton);

    await screen.findByText('Template changes saved.');
    expect(capturedUpdates).toHaveLength(1);
    expect(capturedUpdates[0]?.url).toBe(
      `/clinics/${clinicId}/templates/${templateId}`,
    );
    expect(capturedUpdates[0]?.request).toEqual({
      name: 'Updated Internal Name',
      configuration: createBaseReportTemplateConfig(),
    });
    expect(capturedUpdates[0]?.request).not.toHaveProperty('schemaVersion');
    expect(capturedUpdates[0]?.request).not.toHaveProperty('id');
    expect(capturedUpdates[0]?.request).not.toHaveProperty('clinicId');
    expect(saveButton).toBeDisabled();
    expect(textField('Template name')).toHaveValue('Updated Internal Name');
  });

  it('preserves the local draft and reports an error when Save fails', async () => {
    putStatus = 500;
    await loadEditor();

    fireEvent.change(textField('Report title'), {
      target: { value: 'Unsaved Patient Title' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Save Changes' }));

    expect(
      await screen.findByText('Template could not be saved.'),
    ).toBeVisible();
    expect(textField('Report title')).toHaveValue('Unsaved Patient Title');
    expect(
      within(preview()).getByRole('heading', { name: 'Unsaved Patient Title' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Save Changes' })).toBeEnabled();
  });

  it('prevents Save and shows feedback for whitespace-only template and section titles', async () => {
    await loadEditor();
    const saveButton = screen.getByRole('button', { name: 'Save Changes' });

    fireEvent.change(textField('Template name'), {
      target: { value: '   ' },
    });
    expect(screen.getByText('Enter a template name.')).toBeVisible();
    expect(saveButton).toBeDisabled();

    fireEvent.change(textField('Template name'), {
      target: { value: 'Valid name' },
    });
    fireEvent.change(textField('healthStatus section title'), {
      target: { value: '   ' },
    });
    expect(screen.getByText('Enter a section title.')).toBeVisible();
    expect(saveButton).toBeDisabled();
    expect(capturedUpdates).toHaveLength(0);
  });

  it('opens a blank template with a header-only preview and saves name/theme changes', async () => {
    templatePayload = {
      ...templatePayload,
      name: 'Blank Template',
      configuration: createBlankReportTemplateConfig(),
    };
    renderEditor();

    await screen.findByDisplayValue('Blank Template');
    await screen.findByRole('region', { name: 'Patient report live preview' });
    await within(preview()).findByText('Daniel Carter');
    expect(
      screen.getByText('This template has no configurable sections.'),
    ).toBeVisible();
    expect(within(preview()).getByText('Patient Health Report')).toBeVisible();
    expect(preview().querySelectorAll('[data-report-section]')).toHaveLength(0);

    fireEvent.change(screen.getByRole('textbox', { name: 'Template name' }), {
      target: { value: 'Blank Personalized' },
    });
    fireEvent.change(textField('Report title'), {
      target: { value: 'Personal Report' },
    });
    fireEvent.change(screen.getByLabelText('Accent color'), {
      target: { value: '#8b5cf6' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Save Changes' }));

    await screen.findByText('Template changes saved.');
    expect(capturedUpdates[0]?.request).toEqual({
      name: 'Blank Personalized',
      configuration: {
        theme: { reportTitle: 'Personal Report', accentColor: '#8B5CF6' },
        blocks: [],
      },
    });
    expect(screen.getByRole('button', { name: 'Save Changes' })).toBeDisabled();
  });

  it('keeps editing available when the clinic has no preview patients', async () => {
    patientsAvailable = false;
    renderEditor();

    await screen.findByDisplayValue('Comprehensive Health Report');
    expect(await screen.findByText('Preview unavailable')).toBeVisible();
    fireEvent.change(textField('Template name'), {
      target: { value: 'Editable Without Preview' },
    });
    expect(screen.getByRole('button', { name: 'Save Changes' })).toBeEnabled();
  });

  it('shows a generic unavailable state for a missing or cross-tenant template', async () => {
    renderEditor(clinicId, '30000000-0000-4000-8000-000000000002');

    expect(
      await screen.findByRole('heading', {
        name: 'Template editor unavailable',
      }),
    ).toBeVisible();
    expect(
      screen.queryByText('Executive Wellness Report'),
    ).not.toBeInTheDocument();
    expect(screen.queryByText('Nova Wellness Center')).not.toBeInTheDocument();
  });
});
