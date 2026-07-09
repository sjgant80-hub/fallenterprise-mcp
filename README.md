# @ai-native-solutions/fallenterprise-mcp

Model Context Protocol server (stdio) for [FallEnterprise](https://sjgant80-hub.github.io/fallenterprise/) — exposes the tier assessment, ROI calculator, blueprint, deployment ladder, and tier lookup to any MCP-compatible host (Claude Code / Claude Desktop / any MCP client).

Wraps [`@ai-native-solutions/fallenterprise-sdk`](https://github.com/sjgant80-hub/fallenterprise-sdk).

## Install

### Claude Code

```bash
claude mcp add fallenterprise -- npx -y @ai-native-solutions/fallenterprise-mcp
```

### Claude Desktop (`claude_desktop_config.json`)

```json
{
  "mcpServers": {
    "fallenterprise": {
      "command": "npx",
      "args": ["-y", "@ai-native-solutions/fallenterprise-mcp"]
    }
  }
}
```

## Tools

| Tool | What it does |
|---|---|
| `fallenterprise_assess` | Score 6 assessment answers → recommended tier |
| `fallenterprise_roi` | 3-year ROI projection |
| `fallenterprise_get_tier` | Full record for a named or indexed tier |
| `fallenterprise_list_deployments` | Five deployment options with sovereignty labels |
| `fallenterprise_blueprint` | 5-stage delivery blueprint |
| `fallenterprise_report` | Full transformation report (assessment + ROI + blueprint + ladder) |

## Resources

- `fallenterprise://tiers`
- `fallenterprise://blueprint`
- `fallenterprise://deployments`
- `fallenterprise://questions`
- `fallenterprise://faq`

## Example (Claude Code)

> Score assessment answers `[2, 2, 1, 2, 2, 2]` and give me a 3-year ROI for a 20-person firm spending £1,200/mo on SaaS with a £28 blended hourly rate and 15% expected uplift on a £50k investment.

Claude will call `fallenterprise_assess` and `fallenterprise_roi` and return: Trained tier, 3-year net ~£396k, ~8.9× multiple.

## Licence

MIT © AI Native Solutions
