# CPG Economic Laboratory

An open economic modelling and experimentation platform for exploring, testing
and challenging the mechanisms of Collective Prosperity Governance.

## Purpose

To make the economic mechanisms underlying Collective Prosperity Governance
transparent, accessible and independently testable.

## Principles

- Open source (MIT licence).
- Transparent assumptions with provenance.
- Reproducible calculations.
- Independent criticism.
- No predetermined outcomes.
- Evidence before expansion.

## Live site

https://traffictorch.github.io/cpg-economic-laboratory/

## Modules

1. Public Equity Simulator (equity vs subsidy, reinvestment, debt, losses)
2. Public Revenue Simulator (Appendix B primary balance and sensitivity)
3. Automation Transition Simulator (adoption, labour share, displacement, wages)
4. Prosperity Distribution Simulator (five allocation mechanisms, Gini)
5. Governance & Institutional Risk Simulator (safeguards, capture, shocks)
6. Integrated Economic Stress Test (baseline vs simultaneous shocks)

## Architecture

- Pure calculation engines in `js/engine/` with no DOM dependency.
- Each engine is imported by both its HTML page and `node --test`.
- No backend, database, build step or tracking.

## Run locally

Run the test suite (54 tests):

    node --test

Serve the site:

    python3 -m http.server 8000

Then open http://localhost:8000.

## Challenge CPG

See `contribute.html` for reproducible failure scenarios. Fork, modify, add
models, upload alternative datasets, challenge calculations or submit
competing scenarios.

## Relationship to the book

A companion to *Collective Prosperity Governance: Reimagining Wealth, Work and
Society in the Age of AI and Automation* by Ylia Callan. Independent research
project, not an official government economic model.

## SEO and AEO

- `llms.txt` — answer-engine discovery index.
- `sitemap.xml` and `robots.txt` — search and AI crawler guidance.
- `faq.html` + `data/faq.json` — FAQPage schema and citable answers.
- `data/definitions.json` — DefinedTermSet glossary rendered on methodology.html.
- `scripts/apply-seo-aeo.mjs` — reusable script to regenerate metadata, JSON-LD @graph, quick answers, nav links and sitemap.
