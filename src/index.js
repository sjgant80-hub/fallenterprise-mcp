#!/usr/bin/env node
// @ai-native-solutions/fallenterprise-mcp
// Model Context Protocol (stdio) server for the FallEnterprise SDK.
// MIT · AI Native Solutions

import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
  ListResourcesRequestSchema,
  ReadResourceRequestSchema
} from '@modelcontextprotocol/sdk/types.js';
import fe, {
  TIERS, QUESTIONS, BLUEPRINT, DEPLOYMENT_OPTIONS, FAQ,
  assess, calculateROI, getTier, generateReport
} from '@ai-native-solutions/fallenterprise-sdk';

const server = new Server(
  { name: 'fallenterprise-mcp', version: '1.0.0' },
  { capabilities: { tools: {}, resources: {} } }
);

// ─── TOOLS ─────────────────────────────────────────────
const TOOLS = [
  {
    name: 'fallenterprise_assess',
    description: 'Score six 0-3 answers into a recommended FallEnterprise engagement tier (Starter, Sovereign, Trained, AI-Native Enterprise). Returns tier_index, tier record, and reasoning.',
    inputSchema: {
      type: 'object',
      properties: {
        answers: {
          type: 'array',
          items: { type: 'integer', minimum: 0, maximum: 3 },
          minItems: 6, maxItems: 6,
          description: 'Six integers 0-3 corresponding to the six assessment questions (headcount, data sensitivity, current AI spend, fine-tune corpus, ownership appetite, budget).'
        }
      },
      required: ['answers']
    }
  },
  {
    name: 'fallenterprise_roi',
    description: 'Project 3-year ROI: SaaS eliminated, productivity value, net return, ROI multiple. Uses 1600 productive hours/year.',
    inputSchema: {
      type: 'object',
      properties: {
        saas_monthly:     { type: 'number', description: 'Current monthly AI/SaaS spend (£).' },
        headcount:        { type: 'number', description: 'Number of staff.' },
        hourly_rate:      { type: 'number', description: 'Blended hourly cost per staff (£).' },
        productivity_pct: { type: 'number', description: 'Expected productivity uplift (%). 0-100.' },
        investment:       { type: 'number', description: 'Engagement investment / tier price (£).' }
      },
      required: ['saas_monthly', 'headcount', 'hourly_rate', 'productivity_pct', 'investment']
    }
  },
  {
    name: 'fallenterprise_get_tier',
    description: 'Look up a full FallEnterprise tier record by id (starter|sovereign|trained|enterprise), name, or index 0-3.',
    inputSchema: {
      type: 'object',
      properties: {
        tier: { type: ['string', 'number'], description: 'Tier id, name, or index.' }
      },
      required: ['tier']
    }
  },
  {
    name: 'fallenterprise_list_deployments',
    description: 'Return the five deployment options ranked by sovereignty (Corporate Cloud → Sovereign Network) with data-risk labels.',
    inputSchema: { type: 'object', properties: {} }
  },
  {
    name: 'fallenterprise_blueprint',
    description: 'Return the 5-stage FallEnterprise delivery blueprint (Assessment → Sandbox → Pilot → Rollout → AI-Native Ops).',
    inputSchema: { type: 'object', properties: {} }
  },
  {
    name: 'fallenterprise_report',
    description: 'Generate a full transformation report: recommended tier + ROI + blueprint + deployment ladder, optionally scoped to a company name.',
    inputSchema: {
      type: 'object',
      properties: {
        company: { type: 'string', description: 'Company name (optional).' },
        answers: {
          type: 'array',
          items: { type: 'integer', minimum: 0, maximum: 3 },
          minItems: 6, maxItems: 6,
          description: 'Six 0-3 assessment answers.'
        },
        roi_inputs: {
          type: 'object',
          properties: {
            saas_monthly:     { type: 'number' },
            headcount:        { type: 'number' },
            hourly_rate:      { type: 'number' },
            productivity_pct: { type: 'number' },
            investment:       { type: 'number', description: 'Optional; defaults to recommended tier price.' }
          },
          required: ['saas_monthly', 'headcount', 'hourly_rate', 'productivity_pct']
        }
      },
      required: ['answers', 'roi_inputs']
    }
  }
];

server.setRequestHandler(ListToolsRequestSchema, async () => ({ tools: TOOLS }));

server.setRequestHandler(CallToolRequestSchema, async (req) => {
  const { name, arguments: args = {} } = req.params;
  try {
    let result;
    switch (name) {
      case 'fallenterprise_assess':
        result = assess(args.answers);
        break;
      case 'fallenterprise_roi':
        result = calculateROI(args);
        break;
      case 'fallenterprise_get_tier': {
        const t = getTier(args.tier);
        if (!t) throw new Error(`Unknown tier: ${args.tier}`);
        result = t;
        break;
      }
      case 'fallenterprise_list_deployments':
        result = DEPLOYMENT_OPTIONS;
        break;
      case 'fallenterprise_blueprint':
        result = BLUEPRINT;
        break;
      case 'fallenterprise_report':
        result = generateReport(args);
        break;
      default:
        throw new Error(`Unknown tool: ${name}`);
    }
    return { content: [{ type: 'text', text: JSON.stringify(result, null, 2) }] };
  } catch (err) {
    return {
      isError: true,
      content: [{ type: 'text', text: `Error in ${name}: ${err.message}` }]
    };
  }
});

// ─── RESOURCES ─────────────────────────────────────────
const RESOURCES = [
  { uri: 'fallenterprise://tiers',        name: 'Tiers',        mimeType: 'application/json', description: 'Four engagement tiers (Starter, Sovereign, Trained, AI-Native Enterprise).' },
  { uri: 'fallenterprise://blueprint',    name: 'Blueprint',    mimeType: 'application/json', description: '5-stage delivery blueprint.' },
  { uri: 'fallenterprise://deployments',  name: 'Deployments',  mimeType: 'application/json', description: 'Five deployment options ranked by sovereignty.' },
  { uri: 'fallenterprise://questions',    name: 'Questions',    mimeType: 'application/json', description: 'Six assessment questions.' },
  { uri: 'fallenterprise://faq',          name: 'FAQ',          mimeType: 'application/json', description: 'Frequently asked questions.' }
];

server.setRequestHandler(ListResourcesRequestSchema, async () => ({ resources: RESOURCES }));

server.setRequestHandler(ReadResourceRequestSchema, async (req) => {
  const { uri } = req.params;
  const payload = {
    'fallenterprise://tiers':       TIERS,
    'fallenterprise://blueprint':   BLUEPRINT,
    'fallenterprise://deployments': DEPLOYMENT_OPTIONS,
    'fallenterprise://questions':   QUESTIONS,
    'fallenterprise://faq':         FAQ
  }[uri];
  if (!payload) throw new Error(`Unknown resource: ${uri}`);
  return { contents: [{ uri, mimeType: 'application/json', text: JSON.stringify(payload, null, 2) }] };
});

// ─── Boot ──────────────────────────────────────────────
const transport = new StdioServerTransport();
await server.connect(transport);
process.stderr.write('[fallenterprise-mcp] v1.0.0 stdio ready\n');
