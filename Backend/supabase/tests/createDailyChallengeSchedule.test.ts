import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const migrationPath = new URL('../migrations/20261104070000_schedule_daily_challenge.sql', import.meta.url);

describe('daily challenge schedule migration', () => {
  it('schedules the edge function for 7 AM in America/Denver every day', async () => {
    const migration = await readFile(migrationPath, 'utf8');

    assert.match(migration, /cron\.schedule\(/i);
    assert.match(migration, /'0 \* \* \* \*'/);
    assert.match(migration, /America\/Denver/);
    assert.match(migration, /extract\(hour from timezone\('America\/Denver'/i);
    assert.match(migration, /functions\/v1\/create-daily-challenge/);
  });

  it('replaces the named job so applying the schedule is repeatable', async () => {
    const migration = await readFile(migrationPath, 'utf8');

    assert.match(migration, /cron\.unschedule/i);
    assert.match(migration, /daily-challenge-creator/);
  });
});
