# Ready-made workflows (MCP prompts), Dec 12, 2026

The MCP server offers four prompts, defined in `lib/prompts.js` and registered in `lib/mcp-server.js`. AI apps show them as one-click actions; each tells the assistant which tools to call and what the finished answer contains.

- `ai-power-briefing`: who leads the monthly AI power ranking, what moved, the 2027 and 2030 outlook.
- `company-ai-position`: one company's rank, Four Forces position and evidence.
- `ai-search-visibility-audit`: runs the entity clarity audit on a URL and orders the fixes.
- `agentic-commerce-brief`: how AI shopping agents choose products.

Rules: prompts name only tools in `DATA_TOOLS`, use only what the tools return, and never mention sPEG (retired Nov 28, 2026). `tests/worker.vitest.mjs` checks all three.
