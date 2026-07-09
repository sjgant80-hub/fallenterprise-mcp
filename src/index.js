#!/usr/bin/env node
// fallenterprise-mcp · MCP stdio server wrapping fallenterprise-sdk · MIT · AI-Native Solutions
import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { CallToolRequestSchema, ListToolsRequestSchema } from '@modelcontextprotocol/sdk/types.js';

const server = new Server({ name: 'fallenterprise-mcp', version: '1.0.0' }, { capabilities: { tools: {} } });

const TOOLS = [
  {
    name: 'fallenterprise_open_onboarding',
    description: 'openOnboarding · from fallenterprise-sdk',
    inputSchema: { type: 'object', properties: {} },
    handler: async (args) => {
      const { openOnboarding } = await import('@ai-native-solutions/fallenterprise-sdk');
      return typeof openOnboarding === 'function' ? await openOnboarding(args) : { error: 'openOnboarding not callable' };
    }
  },
  {
    name: 'fallenterprise_close_onboarding',
    description: 'closeOnboarding · from fallenterprise-sdk',
    inputSchema: { type: 'object', properties: {} },
    handler: async (args) => {
      const { closeOnboarding } = await import('@ai-native-solutions/fallenterprise-sdk');
      return typeof closeOnboarding === 'function' ? await closeOnboarding(args) : { error: 'closeOnboarding not callable' };
    }
  },
  {
    name: 'fallenterprise_open_help',
    description: 'openHelp · from fallenterprise-sdk',
    inputSchema: { type: 'object', properties: {} },
    handler: async (args) => {
      const { openHelp } = await import('@ai-native-solutions/fallenterprise-sdk');
      return typeof openHelp === 'function' ? await openHelp(args) : { error: 'openHelp not callable' };
    }
  },
  {
    name: 'fallenterprise_close_help',
    description: 'closeHelp · from fallenterprise-sdk',
    inputSchema: { type: 'object', properties: {} },
    handler: async (args) => {
      const { closeHelp } = await import('@ai-native-solutions/fallenterprise-sdk');
      return typeof closeHelp === 'function' ? await closeHelp(args) : { error: 'closeHelp not callable' };
    }
  },
  {
    name: 'fallenterprise_render_assess',
    description: 'renderAssess · from fallenterprise-sdk',
    inputSchema: { type: 'object', properties: {} },
    handler: async (args) => {
      const { renderAssess } = await import('@ai-native-solutions/fallenterprise-sdk');
      return typeof renderAssess === 'function' ? await renderAssess(args) : { error: 'renderAssess not callable' };
    }
  },
  {
    name: 'fallenterprise_assess_back',
    description: 'assessBack · from fallenterprise-sdk',
    inputSchema: { type: 'object', properties: {} },
    handler: async (args) => {
      const { assessBack } = await import('@ai-native-solutions/fallenterprise-sdk');
      return typeof assessBack === 'function' ? await assessBack(args) : { error: 'assessBack not callable' };
    }
  }
];

server.setRequestHandler(ListToolsRequestSchema, async () => ({
  tools: TOOLS.map(({ handler, ...rest }) => rest)
}));

server.setRequestHandler(CallToolRequestSchema, async (req) => {
  const t = TOOLS.find(x => x.name === req.params.name);
  if (!t) throw new Error('unknown tool: ' + req.params.name);
  const result = await t.handler(req.params.arguments || {});
  return { content: [{ type: 'text', text: JSON.stringify(result) }] };
});

await server.connect(new StdioServerTransport());
console.error('fallenterprise-mcp v1.0.0 · stdio ready');
