import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { DAILY_CHALLENGE_TIME_ZONE } from './timeZone.ts';

describe('daily challenge time zone', () => {
  it('uses the Mountain time zone for challenge scheduling', () => {
    assert.equal(DAILY_CHALLENGE_TIME_ZONE, 'America/Denver');
  });
});
