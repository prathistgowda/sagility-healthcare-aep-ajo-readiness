// Sagility Healthcare AEP/AJO Readiness — deterministic synthetic engine.
// Synthetic case-study only. No client data, no PHI, no confidential details.
// Sagility is named as employer context only (Jul 2023–May 2024).

export const PROFILE_SCALE = 300000; // 300K+ established scale, used as synthetic base

export const DEFAULT_CONFIG = {
  webSdk: 'correct',          // correct | missing | duplicate
  datastream: 'mapped',       // mapped | unmapped | wrongEnv
  identityMap: 'complete',    // complete | ecidOnly | missingPrimary | sharedDevice
  consent: 'captured',        // captured | missing | stale | channelMismatch
  dule: 'applied',            // applied | missing | overRestricted
  mergePolicy: 'timestamp',   // timestamp | staleWinner | datasetPriorityWrong
  audience: 'qualified',      // qualified | overInclusive | underInclusive | batchOnly
  journeyEntry: 'event',      // event | audience | bothNoDedup
  journeyExit: 'exitCriteria',// exitCriteria | none | manual
  suppression: 'preSendGate', // preSendGate | entryOnly | missing
  cja: 'reconciled',          // reconciled | noDataView | identityMismatch
  piiGuard: 'edgeStrip',      // edgeStrip | analyticsOnly | none
};

export const PRESETS = {
  clean: { label: 'Clean healthcare readiness', config: {} },
  ecidOnly: { label: 'ECID-only identity', config: { identityMap: 'ecidOnly' } },
  consentMissing: { label: 'Consent not captured', config: { consent: 'missing', suppression: 'entryOnly' } },
  piiLeakage: { label: 'PII leakage in free text', config: { piiGuard: 'none', dule: 'missing' } },
  duleMissing: { label: 'DULE labels missing', config: { dule: 'missing' } },
  staleMerge: { label: 'Merge policy stale winner', config: { mergePolicy: 'staleWinner', consent: 'stale' } },
  overInclusive: { label: 'Over-inclusive audience', config: { audience: 'overInclusive', journeyEntry: 'bothNoDedup' } },
  noExit: { label: 'No journey exit criteria', config: { journeyExit: 'none' } },
  entryOnlySuppression: { label: 'Entry-only suppression check', config: { suppression: 'entryOnly', consent: 'channelMismatch' } },
  cjaProofGap: { label: 'CJA proof gap', config: { cja: 'identityMismatch' } },
};

const RULES = [
  { key:'webSdk', bad:{missing:['critical',22,'Web SDK not firing','No Web SDK sendEvent means no streaming profile updates; AJO event entry never triggers.','Install/configure Web SDK with the correct datastream ID and verify sendEvent in Assurance/debugger.'],
    duplicate:['high',12,'Duplicate Web SDK events','Double-tagging inflates event counts and can double-enter journeys.','Remove duplicate library/rule; add event deduplication ID and retest.']}, area:'Collection' },
  { key:'datastream', bad:{unmapped:['critical',20,'Datastream unmapped','Events arrive but fields do not map to XDM; profile attributes stay empty.','Map datastream fields to the XDM schema and validate in ingestion diagnostics.'],
    wrongEnv:['critical',18,'Wrong datastream environment','Production traffic lands in a dev sandbox; audiences qualify on stale data.','Point production property to the production datastream; add environment guardrails.']}, area:'Collection' },
  { key:'identityMap', bad:{ecidOnly:['high',14,'ECID-only identity','Device identity is not a person. Known healthcare profiles fragment across devices.','Send authenticated CRM/member identity in identityMap with a primary namespace.'],
    missingPrimary:['high',12,'No primary identity','Merge and audience qualification arbitrate inconsistently across fragments.','Mark exactly one primary identity per identityMap payload.'],
    sharedDevice:['critical',18,'Shared-device wrong merge risk','Family/shared devices can merge different people into one profile — unsafe in healthcare.','Do not link authenticated identity to a shared ECID without a guard; expire device links.']}, area:'Identity' },
  { key:'consent', bad:{missing:['critical',22,'Consent not captured','Marketing sends without captured consent state; suppression cannot be proven.','Capture channel consent into the profile consent field before any journey entry.'],
    stale:['high',12,'Stale consent value','An old opt-in wins over a newer opt-out after merge.','Use timestamp-ordered merge for consent attributes and re-check pre-send.'],
    channelMismatch:['high',12,'Consent channel mismatch','Email consent is being used to justify a different channel send.','Check consent per channel (email/push/SMS) at the pre-send gate.']}, area:'Consent' },
  { key:'dule', bad:{missing:['critical',18,'DULE/governance labels missing','Sensitive healthcare fields can flow to destinations without usage restrictions.','Apply DULE labels and destination usage policies before activation.'],
    overRestricted:['medium',6,'DULE over-restriction','Labels block legitimate activation; audiences export empty.','Review label scope with governance; restrict only sensitive fields.']}, area:'Governance' },
  { key:'mergePolicy', bad:{staleWinner:['high',14,'Stale merge winner','Graph links correctly but winning attributes are old — wrong consent/contact data.','Fix merge policy dataset priority/timestamp order and re-run profile preview.'],
    datasetPriorityWrong:['medium',8,'Dataset priority inverted','Batch source overwrites fresher streaming updates.','Rank streaming dataset above batch for time-sensitive attributes.']}, area:'Profile' },
  { key:'audience', bad:{overInclusive:['high',14,'Over-inclusive audience','Eligibility rules admit profiles outside the intended healthcare cohort.','Tighten segment rules; validate audience size against expected cohort.'],
    underInclusive:['medium',8,'Under-inclusive audience','Eligible profiles are missed; journey reach collapses.','Review segment logic and identity stitching before launch.'],
    batchOnly:['medium',8,'Batch-only qualification','Audience refresh lags; time-sensitive journeys enter late.','Use streaming/edge qualification where timing matters.']}, area:'Audience' },
  { key:'journeyEntry', bad:{bothNoDedup:['high',12,'Dual entry without dedup','Event + audience entry admits the same profile twice.','Add re-entrance rules and a dedup key across entry paths.']}, area:'Journey' },
  { key:'journeyExit', bad:{none:['high',14,'No exit criteria','Profiles keep receiving messages after the goal/opt-out event.','Add exit criteria listening for conversion and opt-out events.'],
    manual:['medium',7,'Manual exit only','Removal depends on operations; sends continue until someone acts.','Automate exit criteria; keep manual removal as fallback only.']}, area:'Journey' },
  { key:'suppression', bad:{entryOnly:['critical',18,'Entry-only suppression check','Consent checked at entry is a snapshot; mid-journey opt-outs still send.','Add a pre-send consent/suppression gate after every wait, branch, and retry.'],
    missing:['critical',24,'No suppression check','Opted-out profiles can be sent to with no guardrail.','Implement suppression list + consent gate before every channel action.']}, area:'Suppression' },
  { key:'cja', bad:{noDataView:['medium',8,'No CJA data view proof','Sends cannot be reconciled to outcomes; readiness is assumed, not proven.','Build CJA connection/data view over journey step and feedback datasets.'],
    identityMismatch:['high',12,'CJA person key mismatch','CJA counts devices while AJO sends to persons; fallout is inflated.','Align CJA person ID with the profile identity used for sending.']}, area:'Measurement' },
  { key:'piiGuard', bad:{analyticsOnly:['high',12,'PII guard analytics-only','PII stripped for reporting still lands in the profile store.','Strip/hash PII at the edge/datastream before ingestion.'],
    none:['critical',22,'No PII leakage guard','Free-text/URL fields can carry PHI/PII into AEP — HIPAA-aware handling fails.','Block identity/PHI fields at collection; audit derived fields before profile.']}, area:'Privacy' },
];

export function evaluate(input = {}) {
  const c = { ...DEFAULT_CONFIG, ...input };
  const findings = [];
  let score = 100;
  for (const rule of RULES) {
    const hit = rule.bad[c[rule.key]];
    if (!hit) continue;
    const [severity, deduct, title, detail, fix] = hit;
    score -= deduct;
    findings.push({ id: `${rule.key}:${c[rule.key]}`, severity, area: rule.area, title, detail, fix,
      impact: impactFor(rule.area, severity) });
  }
  score = Math.max(0, score);
  const critical = findings.filter(f => f.severity === 'critical').length;
  const verdict = critical > 0 || score < 60 ? 'NOT READY' : score < 85 ? 'CONDITIONAL' : 'READY';
  const decision = verdict === 'READY' ? 'GO' : verdict === 'CONDITIONAL' ? 'GO WITH GUARDRAILS' : 'HOLD';

  // Synthetic impact model on the 300K+ base — illustrative, not measured data.
  const dupRate = c.identityMap === 'ecidOnly' ? 0.18 : c.identityMap === 'sharedDevice' ? 0.06 : c.identityMap === 'missingPrimary' ? 0.09 : 0.01;
  const qualRate = c.audience === 'overInclusive' ? 1.35 : c.audience === 'underInclusive' ? 0.55 : c.audience === 'batchOnly' ? 0.8 : 1;
  const atRiskRate = (c.suppression === 'missing' ? 0.08 : c.suppression === 'entryOnly' ? 0.035 : 0.002)
    + (c.consent === 'missing' ? 0.06 : c.consent === 'stale' || c.consent === 'channelMismatch' ? 0.02 : 0)
    + (c.journeyExit === 'none' ? 0.025 : 0);
  const impact = {
    profileScale: PROFILE_SCALE,
    qualifiedProfiles: Math.round(PROFILE_SCALE * qualRate),
    duplicateProfiles: Math.round(PROFILE_SCALE * dupRate),
    atRiskSends: Math.round(PROFILE_SCALE * atRiskRate),
    suppressedCorrectly: c.suppression === 'preSendGate' && c.consent === 'captured',
    proofAvailable: c.cja === 'reconciled',
  };

  const evidence = [
    { layer: 'Collection (Web SDK/datastream)', status: c.webSdk === 'correct' && c.datastream === 'mapped' ? 'PASS' : 'FAIL',
      note: 'sendEvent + XDM mapping verified before profile claims.' },
    { layer: 'Identity & merge (profile)', status: c.identityMap === 'complete' && c.mergePolicy === 'timestamp' ? 'PASS' : 'FAIL',
      note: 'Person identity, primary namespace, winning attributes.' },
    { layer: 'Consent, DULE & PII guard', status: c.consent === 'captured' && c.dule === 'applied' && c.piiGuard === 'edgeStrip' ? 'PASS' : 'FAIL',
      note: 'HIPAA-aware handling: consent state, governance labels, edge PII stripping.' },
    { layer: 'AJO execution (entry/exit/suppression)', status: c.suppression === 'preSendGate' && c.journeyExit === 'exitCriteria' && c.journeyEntry !== 'bothNoDedup' ? 'PASS' : 'FAIL',
      note: 'Entry dedup, exit criteria, pre-send suppression gate.' },
    { layer: 'CJA proof', status: c.cja === 'reconciled' ? 'PASS' : 'FAIL',
      note: 'Journey sends reconciled to outcomes on the same person key.' },
  ];

  const timeline = [
    'Web SDK event → datastream → XDM ingestion',
    'Identity graph link → merge policy winner → unified profile (300K+ scale)',
    'Consent + DULE + PII guard applied before activation',
    'Audience qualification → AJO entry (dedup) → wait/branch',
    'Pre-send suppression gate → channel send or suppress',
    'Exit criteria on goal/opt-out → CJA reconciliation proof',
  ];

  return { config: c, score, verdict, decision, findings, impact, evidence, timeline,
    synthetic: true, note: 'Synthetic case-study. No client data, no PHI, no confidential details.' };
}

function impactFor(area, severity) {
  const base = { Collection:'Profile data missing or duplicated', Identity:'Fragmented or wrongly merged people',
    Consent:'Unproven permission to send', Governance:'Sensitive fields exposed to destinations',
    Profile:'Wrong winning attributes', Audience:'Wrong cohort reached', Journey:'Duplicate or endless messaging',
    Suppression:'Opt-outs still receive sends', Measurement:'Results cannot be proven', Privacy:'PHI/PII leakage risk' };
  return `${base[area] || area} (${severity})`;
}

export function reportText(r) {
  const lines = [
    'Sagility Healthcare AEP/AJO Readiness · Jul 2023–May 2024 (synthetic case-study)',
    `Score ${r.score}/100 · ${r.verdict} · Decision ${r.decision}`,
    `Profiles ${r.impact.profileScale}+ · Qualified ${r.impact.qualifiedProfiles} · Duplicates ${r.impact.duplicateProfiles} · At-risk sends ${r.impact.atRiskSends}`,
    '', 'Findings:',
    ...(r.findings.length ? r.findings.map(f => `- [${f.severity}] ${f.area}: ${f.title} — Fix: ${f.fix}`) : ['- None. Readiness checks pass.']),
    '', 'Evidence:', ...r.evidence.map(e => `- ${e.layer}: ${e.status}`),
    '', r.note,
  ];
  return lines.join('\n');
}
