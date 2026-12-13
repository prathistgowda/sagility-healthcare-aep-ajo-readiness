# Architecture

Deterministic `src/engine.js` (pure, no deps) → `src/app.js` renders controls/presets/verdict/evidence → static `index.html`. Layers: collection (Web SDK/datastream), identity & merge, consent/DULE/PII guard, AJO execution, CJA proof. Synthetic only.
