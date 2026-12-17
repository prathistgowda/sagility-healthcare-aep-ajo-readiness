# Sagility Healthcare AEP/AJO Readiness · Jul 2023–May 2024

![CI](https://img.shields.io/badge/CI-GitHub%20Actions-blue) ![Tests](https://img.shields.io/badge/tests-14-brightgreen) ![Synthetic](https://img.shields.io/badge/data-synthetic%20only-orange)

![Sagility Healthcare AEP/AJO Readiness](assets/social-preview.jpg)

## Demo

![Animated demo](assets/demo.gif)

Interactive synthetic case-study at an illustrative **300K+ healthcare-profile scale**, HIPAA-aware Adobe Experience Platform / Journey Optimizer readiness — before a single journey sends.

**Live demo:** https://prathistgowda.github.io/sagility-healthcare-aep-ajo-readiness/

## What it proves

Readiness is composition, not one setting. Web SDK/datastream, `identityMap`, consent, DULE/governance, merge policy, audience qualification, AJO entry/exit, suppression, PII leakage guard, and CJA measurement each pass alone — and fail together in specific, testable ways.

## Controls & presets

12 controls (collection → identity → consent/governance → profile → audience → journey → suppression → measurement → privacy) and 10 presets: clean readiness, ECID-only identity, consent not captured, PII leakage, DULE missing, stale merge winner, over-inclusive audience, no exit criteria, entry-only suppression, CJA proof gap.

## Outputs

Readiness score, READY/CONDITIONAL/NOT READY verdict, GO / GO WITH GUARDRAILS / HOLD decision, synthetic profile/journey impact on a 300K+ base, severity findings with fixes, 5-layer evidence table, timeline, copyable report, JSON download.

## Run locally

```bash
npm start   # http://localhost:4173
npm test    # 14 deterministic engine tests
```

## Honesty boundary

Synthetic educational case-study. Sagility is named as employer context only (Jul 2023–May 2024). No client name, no confidential details, no PHI, no measured production metrics — impact numbers are an illustrative model on the established 300K+ profile scale. Not an Adobe official validator; verify against current Experience League documentation and your sandbox.

Companion flagships: [AJO Journey Failure Simulator](https://github.com/prathistgowda/ajo-journey-failure-simulator) · [Identity Graph Breakpoint Simulator](https://github.com/prathistgowda/identity-graph-breakpoint-simulator) · [XDM Ingestion Contract Validator](https://github.com/prathistgowda/xdm-ingestion-contract-validator) · [Consent Propagation & Suppression Proof Engine](https://github.com/prathistgowda/consent-propagation-suppression-proof-engine) · [Portfolio](https://prathistgowda.github.io/)


## Expert decision brief

- **Decision:** Ready, conditional, or not ready — healthcare composition fails together.
- **Failure seam:** Web SDK, identityMap, consent, DULE, merge policy, suppression, and measurement each pass alone at 300K+ illustrative scale — and fail as one system.
- **Proof to demand:** Minimum-necessary data only; HIPAA-aware handling with no PHI in synthetic proof; DULE + consent verified before activation; suppression and CJA proof reconciled before first send.
- **Hold / rollback trigger:** Any PII leakage, missing DULE label, or entry-only suppression. Not ready — no journey sends on conditional consent.

Synthetic, deterministic proof only — verify product behaviour against current Adobe Experience League documentation and sandbox evidence before applying to a live org.

## Resume skill mapping

AEP/AJO/CJA healthcare workflows, 300K+ profile unification, Web SDK streaming, Azure Blob activation, Customer AI + Offer Decisioning, HIPAA/DULE controls — the resume's Sagility work (Jul 2023–May 2024), modelled synthetically with no PHI or client detail.

No client name or client data is published here; examples are synthetic and labelled.
