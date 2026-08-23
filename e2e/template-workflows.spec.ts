import { expect, test, type Page } from '@playwright/test';

import { E2E_TEMPLATE_PREFIX } from './database.js';

const LONGEVIA_CLINIC_ID = '10000000-0000-4000-8000-000000000001';
const NOVA_CLINIC_ID = '10000000-0000-4000-8000-000000000002';
const LONGEVIA_PATIENT_ID = '20000000-0000-4000-8000-000000000001';
const NOVA_TEMPLATE_ID = '30000000-0000-4000-8000-000000000002';
const LONGEVIA_TEMPLATES_PATH = `/clinics/${LONGEVIA_CLINIC_ID}/templates`;
const BASE_TEMPLATE_NAME = `${E2E_TEMPLATE_PREFIX}base workflow`;
const BLANK_TEMPLATE_NAME = `${E2E_TEMPLATE_PREFIX}blank workflow`;

async function createTemplate(
  page: Page,
  name: string,
  startingPoint: 'Start from Base' | 'Start Blank',
): Promise<void> {
  await page.getByRole('button', { name: 'Create Template' }).click();
  const dialog = page.getByRole('dialog', { name: 'Create report template' });

  await dialog.getByLabel('Template name').fill(name);
  await dialog.getByRole('radio', { name: startingPoint }).check();
  await dialog.getByRole('button', { name: 'Create Template' }).click();
  await expect(page.getByText(`Template “${name}” created.`)).toBeVisible();
}

async function openTemplateEditor(page: Page, name: string): Promise<string> {
  const templateCard = page
    .getByRole('heading', { name, exact: true })
    .locator('..');

  await templateCard.getByRole('button', { name: 'Edit' }).click();
  await expect(
    page.getByRole('heading', { name: 'Template Editor' }),
  ).toBeVisible();

  const match = page.url().match(/\/templates\/([^/]+)\/edit$/);
  expect(match).not.toBeNull();
  return match![1];
}

async function moveSection(
  page: Page,
  sectionName: string,
  direction: 'ArrowDown' | 'ArrowUp',
): Promise<void> {
  const handle = page.getByRole('button', {
    name: `Reorder ${sectionName}`,
  });

  await handle.focus();
  await handle.press('Space');
  await handle.press(direction);
  await handle.press('Space');
}

async function editorBlockIds(page: Page): Promise<string[]> {
  return page
    .locator('[data-sortable-block]')
    .evaluateAll((blocks) =>
      blocks.map((block) => block.getAttribute('data-sortable-block') ?? ''),
    );
}

test.describe('report template acceptance', () => {
  test('persists a Base template through the editor and renders it in a patient report', async ({
    page,
  }) => {
    await page.goto(LONGEVIA_TEMPLATES_PATH);
    await expect(
      page.getByRole('heading', { name: 'Comprehensive Health Report' }),
    ).toBeVisible();

    await createTemplate(page, BASE_TEMPLATE_NAME, 'Start from Base');
    const templateId = await openTemplateEditor(page, BASE_TEMPLATE_NAME);

    await page
      .getByLabel('Report title')
      .fill('E2E Personalized Health Review');
    await page.getByRole('switch', { name: 'Your Story visible' }).uncheck();
    await moveSection(page, 'Health Status', 'ArrowDown');
    await expect
      .poll(() => editorBlockIds(page))
      .toEqual([
        'your-story',
        'health-status',
        'health-goals',
        'care-plan',
        'orders',
        'timeline',
        'coach',
        'health-deep-dive',
      ]);

    await page.getByRole('button', { name: 'Save Changes' }).click();
    await expect(page.getByText('Template changes saved.')).toBeVisible();
    await page.reload();

    await expect(page.getByLabel('Report title')).toHaveValue(
      'E2E Personalized Health Review',
    );
    await expect(
      page.getByRole('switch', { name: 'Your Story visible' }),
    ).not.toBeChecked();
    await expect
      .poll(() => editorBlockIds(page))
      .toEqual([
        'your-story',
        'health-status',
        'health-goals',
        'care-plan',
        'orders',
        'timeline',
        'coach',
        'health-deep-dive',
      ]);

    await page.goto(
      `/clinics/${LONGEVIA_CLINIC_ID}/patients/${LONGEVIA_PATIENT_ID}/report?templateId=${templateId}`,
    );
    await expect(
      page.getByRole('heading', { name: 'E2E Personalized Health Review' }),
    ).toBeVisible();
    await expect(page.locator('[data-report-section="story"]')).toHaveCount(0);
    await expect(page.locator('[data-report-section]').first()).toHaveAttribute(
      'data-report-section',
      'healthStatus',
    );
  });

  test('composes and persists a Blank template', async ({ page }) => {
    await page.goto(LONGEVIA_TEMPLATES_PATH);
    await createTemplate(page, BLANK_TEMPLATE_NAME, 'Start Blank');
    await openTemplateEditor(page, BLANK_TEMPLATE_NAME);

    await expect(page.getByText('No configurable sections yet.')).toBeVisible();
    await expect(page.locator('[data-sortable-block]')).toHaveCount(0);

    await page.getByRole('button', { name: 'Add Section' }).click();
    await page.getByRole('button', { name: 'Health Status' }).click();
    await page.getByRole('button', { name: 'Add Section' }).click();
    await page.getByRole('button', { name: 'Health Goals' }).click();
    await page
      .getByLabel('Health Goals section title')
      .fill('Personal Health Goals');
    await moveSection(page, 'Personal Health Goals', 'ArrowUp');
    await expect
      .poll(() => editorBlockIds(page))
      .toEqual(['health-goals', 'health-status']);

    await page.getByRole('button', { name: 'Save Changes' }).click();
    await expect(page.getByText('Template changes saved.')).toBeVisible();
    await page.reload();

    await expect(page.getByLabel('Health Goals section title')).toHaveValue(
      'Personal Health Goals',
    );
    await expect
      .poll(() => editorBlockIds(page))
      .toEqual(['health-goals', 'health-status']);
  });

  test('shows a generic unavailable state for a cross-tenant editor URL', async ({
    page,
  }) => {
    await page.goto(
      `/clinics/${LONGEVIA_CLINIC_ID}/templates/${NOVA_TEMPLATE_ID}/edit`,
    );

    await expect(
      page.getByRole('heading', { name: 'Template editor unavailable' }),
    ).toBeVisible();
    await expect(page.getByText('Nova Wellness Center')).toHaveCount(0);
    await expect(page.getByText('Executive Wellness Report')).toHaveCount(0);
    await expect(page.locator('body')).not.toContainText(NOVA_CLINIC_ID);
  });
});
