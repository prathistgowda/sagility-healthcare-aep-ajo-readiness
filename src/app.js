import { DEFAULT_CONFIG, PRESETS, evaluate, reportText } from './engine.js';
const FIELDS = [
 ['webSdk','Web SDK',['correct','missing','duplicate']],
 ['datastream','Datastream',['mapped','unmapped','wrongEnv']],
 ['identityMap','identityMap',['complete','ecidOnly','missingPrimary','sharedDevice']],
 ['consent','Consent',['captured','missing','stale','channelMismatch']],
 ['dule','DULE / governance',['applied','missing','overRestricted']],
 ['mergePolicy','Merge policy',['timestamp','staleWinner','datasetPriorityWrong']],
 ['audience','Audience qualification',['qualified','overInclusive','underInclusive','batchOnly']],
 ['journeyEntry','Journey entry',['event','audience','bothNoDedup']],
 ['journeyExit','Journey exit',['exitCriteria','none','manual']],
 ['suppression','Suppression',['preSendGate','entryOnly','missing']],
 ['cja','CJA measurement',['reconciled','noDataView','identityMismatch']],
 ['piiGuard','PII leakage guard',['edgeStrip','analyticsOnly','none']],
];
let config = { ...DEFAULT_CONFIG };
const $ = id => document.getElementById(id);
const presetsEl = $('presets'), controlsEl = $('controls');
for (const [key, p] of Object.entries(PRESETS)) {
  const b = document.createElement('button'); b.textContent = p.label;
  b.onclick = () => { config = { ...DEFAULT_CONFIG, ...p.config }; sync(); render(); };
  presetsEl.appendChild(b);
}
const selects = {};
for (const [key, label, opts] of FIELDS) {
  const wrap = document.createElement('label'); wrap.textContent = label;
  const s = document.createElement('select');
  for (const o of opts) { const op = document.createElement('option'); op.value = o; op.textContent = o; s.appendChild(op); }
  s.onchange = () => { config[key] = s.value; render(); };
  selects[key] = s; wrap.appendChild(s); controlsEl.appendChild(wrap);
}
function sync(){ for (const k in selects) selects[k].value = config[k]; }
function render(){
  const r = evaluate(config);
  $('verdict').innerHTML = `<p class="score">${r.score}/100</p><p><strong>${r.verdict}</strong> · Decision <strong>${r.decision}</strong></p>`;
  $('impact').innerHTML = `<ul><li>Profile scale: ${r.impact.profileScale.toLocaleString()}+</li><li>Qualified: ${r.impact.qualifiedProfiles.toLocaleString()}</li><li>Duplicate profiles: ${r.impact.duplicateProfiles.toLocaleString()}</li><li>At-risk sends: ${r.impact.atRiskSends.toLocaleString()}</li><li>Suppression correct: ${r.impact.suppressedCorrectly}</li><li>CJA proof available: ${r.impact.proofAvailable}</li></ul>`;
  $('evidence').innerHTML = '<table>' + r.evidence.map(e=>`<tr><td>${e.layer}</td><td class="${e.status.toLowerCase()}">${e.status}</td><td>${e.note}</td></tr>`).join('') + '</table>';
  $('timeline').innerHTML = r.timeline.map(t=>`<li>${t}</li>`).join('');
  $('findings').innerHTML = r.findings.length ? r.findings.map(f=>`<article class="finding ${f.severity}"><h3>[${f.severity}] ${f.area}: ${f.title}</h3><p>${f.detail}</p><p><strong>Fix:</strong> ${f.fix}</p><p><strong>Impact:</strong> ${f.impact}</p></article>`).join('') : '<p>No findings. Readiness checks pass.</p>';
  $('report').textContent = reportText(r);
  window.__result = r;
}
$('copy').onclick = () => navigator.clipboard?.writeText($('report').textContent);
$('download').onclick = () => {
  const blob = new Blob([JSON.stringify(window.__result, null, 2)], {type:'application/json'});
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'sagility-readiness.json'; a.click();
};
sync(); render();
