
# Mini Workflow Builder (AI)

- Drag **Trigger → Fetch → AI Agent → Table**, connect edges, click **Run Workflow**.
- **AI Agent** executes:
  - **Mock mode** if no `VITE_OPENAI_API_KEY` is set (safe for demos).
  - **OpenAI** if `VITE_OPENAI_API_KEY` is set.
- Table previews the first 10 rows at a context path (default `data` or set to `ai.output`).

## Dev
```bash
npm i
npm run dev
```

## Configure OpenAI (optional)
Create `.env` with:
```
VITE_OPENAI_API_KEY=sk-...
```

## Notes
- All state persisted to `localStorage` (`workflow-state-v2`).
- Change Fetch URL and re-run to repopulate dynamically.
