// Ready-made workflows (MCP prompts). AI apps show these as one-click actions; each tells the
// assistant which exmxc tools to call and what a finished answer contains. A prompt may only
// name tools in DATA_TOOLS (tests/registry.test.mjs checks this). Public text: no internal
// workflow, data source or vendor names, and nothing about sPEG (retired Nov 28, 2026).

export const PROMPTS = [
  {
    name: "ai-power-briefing",
    title: "Who is winning in AI right now",
    description: "A short briefing on the most powerful AI companies from exmxc's latest monthly ranking: who leads, what moved and why, and the 2027 and 2030 outlook.",
    arguments: [{ name: "focus", description: "Optional company or group to focus on (e.g. Nvidia, model developers, cloud)", required: false }],
    tools: ["ex.ai_power.rankings.get"],
    build: (a) => `Give a briefing on who holds power in AI right now.
${a.focus ? `Focus: ${a.focus}\n` : ""}
Steps:
1. Call ex.ai_power.rankings.get for the latest edition (no arguments), then again with year "2027" and year "2030" to see how the order is forecast to change.
2. Use only what the ranking returns. Quote the edition date.

Answer with: the top 10 today and the forces (compute, interface, alignment, energy) behind each position, the three biggest moves since the last edition and why, who rises or falls by 2030, and one call you would make from this ranking with what would prove it wrong.`
  },
  {
    name: "company-ai-position",
    title: "Where does a company stand in AI",
    description: "Assess one company's position in the AI economy: its rank, the forces that give it power, and the evidence behind each judgment.",
    arguments: [{ name: "company", description: "Company name or ticker", required: true }],
    tools: ["ex.power_lens.v2.get", "ex.ai_power.rankings.get", "ex.ai_power.profiles.get"],
    build: (a) => `Assess where ${a.company} stands in the AI economy.

Steps:
1. Call ex.power_lens.v2.get with query "${a.company}" for its mechanism, Four Forces mapping and anchored judgments.
2. Call ex.ai_power.rankings.get to find its current rank and forecast.
3. Call ex.ai_power.profiles.get with query "${a.company}" for the evidence behind each judgment.

Answer with: its rank and trend, where its power comes from, where it is exposed, and a one-line verdict. Say plainly when exmxc has not assessed the company or marks a judgment unknown; do not fill the gap.`
  },
  {
    name: "ai-search-visibility-audit",
    title: "Can AI search find my website",
    description: "Audit whether AI search engines and AI agents can read and identify a website, then list the fixes in order of impact.",
    arguments: [{ name: "url", description: "Public https URL of the site", required: true }],
    tools: ["ex.eei.audit.run"],
    build: (a) => `Audit how visible ${a.url} is to AI search engines and AI agents.

Steps:
1. Call ex.eei.audit.run with url "${a.url}".
2. Explain each finding in plain words for a site owner.

Answer with: the entity clarity score and what it means, whether AI crawlers are allowed in, whether the page reads without scripts, whether the site says clearly who it is (structured data), and the five fixes in order of impact, each with how to check it worked.`
  },
  {
    name: "agentic-commerce-brief",
    title: "How AI shopping agents choose products",
    description: "Brief a brand or retailer on how AI assistants and shopping agents pick products, and what to change to be chosen.",
    arguments: [{ name: "category", description: "Optional product category or brand", required: false }],
    tools: ["ex.ai_commerce.signal.get"],
    build: (a) => `Brief a brand on how AI shopping agents choose products.
${a.category ? `Category or brand: ${a.category}\n` : ""}
Steps:
1. Call ex.ai_commerce.signal.get for the latest release.
2. Use only what the release reports; quote its release date and say where evidence is thin.

Answer with: how AI assistants pick products today, what shoppers trust and distrust, the sourced numbers on AI shopping use, and the three things a brand should change first.`
  }
];

export function registerPrompts(server, z) {
  for (const prompt of PROMPTS) {
    const argsSchema = Object.fromEntries(
      prompt.arguments.map((a) => {
        const base = z.string().max(500).describe(a.description);
        return [a.name, a.required ? base.min(1) : base.optional()];
      })
    );
    server.registerPrompt(
      prompt.name,
      { title: prompt.title, description: prompt.description, argsSchema },
      (args) => ({
        description: prompt.description,
        messages: [{ role: "user", content: { type: "text", text: prompt.build(args || {}) } }]
      })
    );
  }
}
