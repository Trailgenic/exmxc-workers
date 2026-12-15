# Official MCP Registry listing (ai.exmxc/exmxc)

This folder is the live listing in the official MCP Registry, which agent directories such as contextdog read. It is separate from `registry/server.json`, which `npm run registry:build` regenerates for other directories.

How it publishes: any change to `registry/official/` merged to main runs `.github/workflows/publish-registry.yml`. The workflow signs in with DNS proof for exmxc.ai and publishes `server.json`.

Needs two things, both set Dec 12, 2026:
- A TXT record on the exmxc.ai apex: `v=MCPv1; k=ed25519; p=<public key>`. A second, older MCPv1 TXT record from the Nov 27 publish can stay; the registry accepts any matching key.
- The GitHub Actions secret `MCP_PRIVATE_KEY`: the 64-character hex private key matching that TXT record. Never commit it.

Rules for each update:
- Bump `version`; the registry refuses a version it already has.
- `description` is 100 characters at most, plain words agents search for, and only what the tools return. sPEG was retired Nov 28, 2026 and must not appear.

History: v2.17.0 (Nov 27, 2026, published by hand) said "AI Power Index rankings, sPEG growth-valuation data and AI commerce research." v2.18.0 removes sPEG.

Icon (Dec 12, 2026): each listing carries `icons` pointing at the site's own logo file (https, under 255 characters). If the site moves that file, update the URL and bump the version.
