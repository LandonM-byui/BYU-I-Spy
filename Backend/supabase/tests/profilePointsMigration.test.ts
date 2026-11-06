import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const migrationPath = new URL('../migrations/20261106000000_add_profile_points_and_journey_awards.sql', import.meta.url);

describe('profile points migration', () => {
  it('adds nonnegative score columns and backfills approved Daily Find points', async () => {
    const migration = await readFile(migrationPath, 'utf8');

    assert.match(migration, /add column weekly_points integer not null default 0/i);
    assert.match(migration, /add column all_time_points integer not null default 0/i);
    assert.match(migration, /sum\(points_earned\)/i);
    assert.match(migration, /verification_status\s*=\s*'approved'/i);
  });

  it('credits approved Daily Find points only on the first transition to approved', async () => {
    const migration = await readFile(migrationPath, 'utf8');

    assert.match(migration, /old\.verification_status is distinct from 'approved'/i);
    assert.match(migration, /new\.verification_status = 'approved'/i);
    assert.match(migration, /weekly_points\s*=\s*weekly_points\s*\+\s*new\.points_earned/i);
    assert.match(migration, /all_time_points\s*=\s*all_time_points\s*\+\s*new\.points_earned/i);
  });

  it('uses a unique award key and credits journey points to all-time only', async () => {
    const migration = await readFile(migrationPath, 'utf8');

    assert.match(migration, /unique\s*\(profile_id, journey_id, landmark_location_id\)/i);
    assert.match(migration, /all_time_points\s*=\s*all_time_points\s*\+\s*new\.points_earned/i);
    assert.match(migration, /alter table public\.finding_journey_award enable row level security/i);
  });

  it('schedules weekly point reset at Saturday midnight in America/Denver', async () => {
    const migration = await readFile(migrationPath, 'utf8');

    assert.match(migration, /weekly-points-reset/);
    assert.match(migration, /extract\(dow from timezone\('America\/Denver'/i);
    assert.match(migration, /extract\(hour from timezone\('America\/Denver'/i);
    assert.match(migration, /weekly_points\s*=\s*0/i);
  });

  it('prevents authenticated users from editing score columns directly', async () => {
    const migration = await readFile(migrationPath, 'utf8');

    assert.match(migration, /revoke update on public\.profile from authenticated/i);
    assert.match(migration, /grant update\s*\(username, display_name\) on public\.profile to authenticated/i);
  });
});
