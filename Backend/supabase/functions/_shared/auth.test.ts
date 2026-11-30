import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { userIdFromClaims } from './auth.ts';

describe('userIdFromClaims', () => {
  it('prefers the claim id', () => {
    assert.equal(userIdFromClaims({ id: 'id-value', sub: 'subject-value' }), 'id-value');
  });

  it('falls back to the subject claim', () => {
    assert.equal(userIdFromClaims({ sub: 'subject-value' }), 'subject-value');
  });

  it('returns null when no user claim identifies a user', () => {
    assert.equal(userIdFromClaims(undefined), null);
    assert.equal(userIdFromClaims({}), null);
  });
});
