# MCP tool descriptions (Dec 12, 2026)

Agent directories such as contextdog (which reads the official MCP Registry and checks servers hourly) rank MCP servers by how well the server and tool descriptions match the words in a search, with rare words weighted more.

Baseline on Dec 12, 2026: exmxc was #1 for "AI power rankings" and "entity clarity", #2 for "AI power index", #7 for "AI company rankings", and outside the top 10 for "AI visibility audit", "AI search visibility", "generative engine optimization", "AI commerce" and "agentic commerce".

Change: the descriptions of `ex.ai_power.rankings.get`, `ex.eei.audit.run` and `ex.ai_commerce.signal.get` in `lib/registry.js` now use those plain words. The dataset descriptions in `DATASETS` are unchanged.

Rules: describe only what the tool returns. sPEG was retired on Nov 28, 2026, so no description should offer sPEG or stock-valuation data. The official MCP Registry listing (ai.exmxc/exmxc) lives in `registry/official/`; see `registry/official/PUBLISHING.md`. `registry/server.json` is a generated packet for other directories, not that listing.
