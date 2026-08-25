# CloFast FI UI 2.0 — Intent-First Financial Intelligence

React 19 + Vite implementation of the approved CloFast workspace with natural-language intent as the primary starting point.

## Run

```bash
npm install
npm run dev
```

The Vite development server defaults to `http://localhost:5173`.

```bash
npm run build
npm run preview
npm run lint
```

## Experience implemented

- Agent Hub is the first screen.
- Workspace Home leads with a prominent request composer and structured analysis plan.
- Run Analysis opens the contextual 13-step Agent Flow and keeps the center surface stable.
- Financial Intelligence, Reconciliation, and Insurance agent cards use demo-only content.
- The Financial Intelligence workspace retains the workbook model while exposing one contextual surface at a time.
- Sources and Templates open in the focused left pane.
- Agent Flow appears only for a live or reviewable run.
- Modules use a compact launcher and open in the center.
- Cash Flow, insight-first Analytics, and Forecast & Risk modules are included.
- Outputs use a temporary drawer and center preview.
- The CloFast assistant remains available at the bottom with run, source, template, and module context.

## Services retained from V5B

The frontend keeps the existing relative `/api/*` calls for local CSV/XLSX upload and deterministic finance processing. In local development, Vite forwards them to `VITE_BACKEND_BASE_URL`. The existing local-only Ollama assistant integration is also retained through `/ollama/*`.

```bash
VITE_BACKEND_BASE_URL=http://localhost:8000
VITE_OLLAMA_BASE_URL=http://localhost:11434
VITE_OLLAMA_MODEL=qwen3:4b
```

If those local services are unavailable, the frontend continues to render its existing synthetic workspace data and displays the existing unavailable state for affected service actions.

## Demo-only versus later support

- Hub recent work, finance records, review states, connector actions, and output history are representative data.
- Insurance is Coming Soon.
- Reconciliation retains the existing demo/placeholder experience.
- Production persistence, authentication, connectors, cross-agent artifact permissions, and generated XLSX/PDF files require later service work.

No backend, API contract, deterministic engine, or finance-processing architecture was changed in this redesign.
