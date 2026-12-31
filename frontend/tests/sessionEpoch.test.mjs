import assert from 'node:assert/strict';
import { test } from 'node:test';
import { SessionEpoch } from '../src/api/sessionEpoch.ts';

test('a refresh result from before logout cannot update the active session', async () => {
  const session = new SessionEpoch();
  const refreshGeneration = session.capture();
  let resolveRefresh;
  const refresh = new Promise((resolve) => { resolveRefresh = resolve; });
  let applied = false;
  const applyingRefresh = refresh.then(() => {
    if (session.isCurrent(refreshGeneration)) applied = true;
  });

  session.invalidate();
  resolveRefresh();
  await applyingRefresh;

  assert.equal(applied, false);
});

test('a refresh result applies while its session generation remains current', async () => {
  const session = new SessionEpoch();
  const refreshGeneration = session.capture();
  let applied = false;
  if (session.isCurrent(refreshGeneration)) applied = true;

  assert.equal(applied, true);
});
