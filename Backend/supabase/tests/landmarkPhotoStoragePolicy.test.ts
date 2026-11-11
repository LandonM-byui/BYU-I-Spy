import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const migrationPath = new URL('../migrations/20261111000000_allow_authenticated_landmark_photo_reads.sql', import.meta.url);

describe('landmark photo storage policy migration', () => {
  it('allows authenticated reads only from the landmark photos bucket', async () => {
    const migration = await readFile(migrationPath, 'utf8');

    assert.match(migration, /on\s+storage\.objects\s+for\s+select\s+to\s+authenticated/i);
    assert.match(migration, /using\s*\(\s*bucket_id\s*=\s*'landmark-photos'\s*\)/i);
  });

  it('does not make the landmark photo bucket public', async () => {
    const migration = await readFile(migrationPath, 'utf8');

    assert.doesNotMatch(migration, /update\s+storage\.buckets\s+set\s+public\s*=\s*true/i);
  });
});
