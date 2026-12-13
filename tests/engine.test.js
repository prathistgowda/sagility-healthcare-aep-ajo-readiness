import test from 'node:test';
import assert from 'node:assert/strict';
import { evaluate, PRESETS, DEFAULT_CONFIG, reportText, PROFILE_SCALE } from '../src/engine.js';

test('clean preset is READY / GO with no findings', () => {
  const r = evaluate(PRESETS.clean.config);
  assert.equal(r.verdict, 'READY'); assert.equal(r.decision, 'GO'); assert.equal(r.findings.length, 0); assert.equal(r.score, 100);
});
test('profile scale is 300K+', () => assert.equal(PROFILE_SCALE, 300000));
test('ten presets exist', () => assert.equal(Object.keys(PRESETS).length, 10));
test('every preset evaluates deterministically', () => {
  for (const p of Object.values(PRESETS)) assert.deepEqual(evaluate(p.config), evaluate(p.config));
});
test('missing consent + entry-only suppression is NOT READY', () => {
  const r = evaluate(PRESETS.consentMissing.config);
  assert.equal(r.verdict, 'NOT READY'); assert.equal(r.decision, 'HOLD'); assert.ok(r.impact.atRiskSends > 0);
});
test('PII leakage preset flags privacy critical', () => {
  const r = evaluate(PRESETS.piiLeakage.config);
  assert.ok(r.findings.some(f => f.area === 'Privacy' && f.severity === 'critical'));
});
test('ECID-only increases duplicate profiles vs clean', () => {
  assert.ok(evaluate(PRESETS.ecidOnly.config).impact.duplicateProfiles > evaluate({}).impact.duplicateProfiles);
});
test('over-inclusive audience qualifies more than scale', () => {
  assert.ok(evaluate(PRESETS.overInclusive.config).impact.qualifiedProfiles > PROFILE_SCALE);
});
test('no exit criteria creates at-risk sends', () => {
  assert.ok(evaluate(PRESETS.noExit.config).impact.atRiskSends > evaluate({}).impact.atRiskSends);
});
test('CJA proof gap removes proof', () => {
  assert.equal(evaluate(PRESETS.cjaProofGap.config).impact.proofAvailable, false);
  assert.equal(evaluate({}).impact.proofAvailable, true);
});
test('evidence table has five layers, clean all PASS', () => {
  const r = evaluate({}); assert.equal(r.evidence.length, 5); assert.ok(r.evidence.every(e => e.status === 'PASS'));
});
test('shared device is critical identity finding', () => {
  const r = evaluate({ identityMap: 'sharedDevice' });
  assert.ok(r.findings.some(f => f.area === 'Identity' && f.severity === 'critical'));
});
test('report text carries synthetic/no-PHI note', () => {
  const t = reportText(evaluate({})); assert.match(t, /synthetic/i); assert.match(t, /no PHI/i);
});
test('defaults are complete config', () => assert.equal(Object.keys(DEFAULT_CONFIG).length, 12));
