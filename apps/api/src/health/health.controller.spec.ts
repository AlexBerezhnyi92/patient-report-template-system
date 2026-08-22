import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { HealthController } from './health.controller.js';

describe('HealthController', () => {
  it('reports an ok status', () => {
    const controller = new HealthController();

    assert.deepEqual(controller.getHealth(), { status: 'ok' });
  });
});
