import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react';
import {
  createBaseReportTemplateConfig,
  createBlankReportTemplateConfig,
  reportTemplateWriteRequestSchema,
  type ReportTemplateWriteRequest,
} from '@patient-report/shared';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { createMemoryRouter, RouterProvider } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { TemplatesPage } from './TemplatesPage';

const clinicA = {
  id: '10000000-0000-4000-8000-000000000001',
  name: 'Longevia Health Clinic',
};
const clinicB = {
  id: '10000000-0000-4000-8000-000000000002',
  name: 'Nova Wellness Center',
};
const timestamp = '2026-08-23T12:00:00.000Z';

interface TemplateSummaryPayload {
  id: string;
  name: string;
  schemaVersion: number;
  createdAt: string;
  updatedAt: string;
}

interface CapturedCreation {
  clinicId: string;
  request: ReportTemplateWriteRequest;
}

let templatesByClinic: Record<string, TemplateSummaryPayload[]>;
let capturedCreations: CapturedCreation[];
let templateListRequests: string[];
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

function renderTemplatesPage(initialClinicId = clinicA.id) {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  });
  const router = createMemoryRouter(
    [
      {
        path: '/clinics/:clinicId/templates',
        element: <TemplatesPage />,
      },
    ],
    { initialEntries: [`/clinics/${initialClinicId}/templates`] },
  );

  render(
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>,
  );

  return { queryClient, router };
}

async function openCreationDialog(name: string) {
  await screen.findByRole('heading', { name: 'Comprehensive Health Report' });
  fireEvent.click(screen.getByRole('button', { name: 'Create Template' }));

  const dialog = await screen.findByRole('dialog', {
    name: 'Create report template',
  });
  fireEvent.change(within(dialog).getByLabelText(/Template name/), {
    target: { value: name },
  });

  return dialog;
}

beforeEach(() => {
  templatesByClinic = {
    [clinicA.id]: [
      {
        id: '30000000-0000-4000-8000-000000000001',
        name: 'Comprehensive Health Report',
        schemaVersion: 1,
        createdAt: timestamp,
        updatedAt: timestamp,
      },
    ],
    [clinicB.id]: [
      {
        id: '30000000-0000-4000-8000-000000000002',
        name: 'Executive Wellness Report',
        schemaVersion: 1,
        createdAt: timestamp,
        updatedAt: timestamp,
      },
    ],
  };
  capturedCreations = [];
  templateListRequests = [];
  fetchMock = vi.fn<typeof fetch>();
  vi.stubGlobal('fetch', fetchMock);

  fetchMock.mockImplementation(async (input, init) => {
    const url = getRequestUrl(input);

    if (url.pathname === '/clinics') {
      return jsonResponse([clinicA, clinicB]);
    }

    const templateRoute = url.pathname.match(/^\/clinics\/([^/]+)\/templates$/);

    if (!templateRoute?.[1]) {
      return jsonResponse({ message: 'Not found' }, 404);
    }

    const clinicId = templateRoute[1];

    if (init?.method === 'POST') {
      const request = reportTemplateWriteRequestSchema.parse(
        JSON.parse(String(init.body)) as unknown,
      );
      const id = `40000000-0000-4000-8000-${String(capturedCreations.length + 1).padStart(12, '0')}`;
      const summary = {
        id,
        name: request.name,
        schemaVersion: 1,
        createdAt: timestamp,
        updatedAt: timestamp,
      };

      capturedCreations.push({ clinicId, request });
      templatesByClinic[clinicId] = [
        ...(templatesByClinic[clinicId] ?? []),
        summary,
      ];

      return jsonResponse(
        {
          ...summary,
          clinicId,
          configuration: request.configuration,
        },
        201,
      );
    }

    templateListRequests.push(clinicId);
    return jsonResponse(templatesByClinic[clinicId] ?? []);
  });
});

describe('TemplatesPage', () => {
  it('navigates from a template card to its clinic-scoped editor', async () => {
    const { router } = renderTemplatesPage();

    await screen.findByRole('heading', { name: 'Comprehensive Health Report' });
    fireEvent.click(screen.getByRole('button', { name: 'Edit' }));

    await waitFor(() =>
      expect(router.state.location.pathname).toBe(
        `/clinics/${clinicA.id}/templates/30000000-0000-4000-8000-000000000001/edit`,
      ),
    );
  });

  it('creates from Base with the canonical payload and refreshes the list', async () => {
    renderTemplatesPage();
    const dialog = await openCreationDialog('  Base Creation Test  ');

    fireEvent.click(
      within(dialog).getByRole('button', { name: 'Create Template' }),
    );

    await screen.findByRole('heading', { name: 'Base Creation Test' });
    expect(capturedCreations).toEqual([
      {
        clinicId: clinicA.id,
        request: {
          name: 'Base Creation Test',
          configuration: createBaseReportTemplateConfig(),
        },
      },
    ]);
    expect(
      templateListRequests.filter((clinicId) => clinicId === clinicA.id),
    ).toHaveLength(2);
    expect(
      screen.getByText('Template “Base Creation Test” created.'),
    ).toBeInTheDocument();
  });

  it('creates from Blank with an empty blocks array', async () => {
    renderTemplatesPage();
    const dialog = await openCreationDialog('Blank Creation Test');

    fireEvent.click(within(dialog).getByRole('radio', { name: /Start Blank/ }));
    fireEvent.click(
      within(dialog).getByRole('button', { name: 'Create Template' }),
    );

    await screen.findByRole('heading', { name: 'Blank Creation Test' });
    expect(capturedCreations[0]).toEqual({
      clinicId: clinicA.id,
      request: {
        name: 'Blank Creation Test',
        configuration: createBlankReportTemplateConfig(),
      },
    });
    expect(capturedCreations[0]?.request.configuration.blocks).toEqual([]);
  });

  it('does not submit an empty or whitespace-only template name', async () => {
    renderTemplatesPage();
    const dialog = await openCreationDialog('   ');
    const createButton = within(dialog).getByRole('button', {
      name: 'Create Template',
    });

    expect(createButton).toBeDisabled();
    fireEvent.submit(createButton.closest('form')!);

    expect(
      await within(dialog).findByText('Enter a template name.'),
    ).toBeVisible();
    expect(capturedCreations).toHaveLength(0);
  });

  it('navigates between clinics and displays only the selected clinic list', async () => {
    const { router } = renderTemplatesPage();

    await screen.findByRole('heading', { name: 'Comprehensive Health Report' });
    fireEvent.mouseDown(screen.getByLabelText('Clinic'));
    fireEvent.click(await screen.findByRole('option', { name: clinicB.name }));

    await screen.findByRole('heading', { name: 'Executive Wellness Report' });
    await waitFor(() =>
      expect(router.state.location.pathname).toBe(
        `/clinics/${clinicB.id}/templates`,
      ),
    );
    expect(
      screen.queryByRole('heading', { name: 'Comprehensive Health Report' }),
    ).not.toBeInTheDocument();
    expect(templateListRequests).toContain(clinicB.id);
  });
});
