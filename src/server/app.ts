import express from 'express';
import { homeRoute, mcpGetRoute, mcpPostRoute } from './routes.js';
import { createMcpServer } from './mcp.js';

export function createApp() {
  const app = express();
  const server = createMcpServer();
  const port = process.env.PORT || 3000;

  app.use(express.json());

  app.get('/', homeRoute(port));
  app.get('/mcp', mcpGetRoute());
  app.post('/mcp', mcpPostRoute(server));

  return { app, port };
}
