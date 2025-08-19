import { Request, Response } from 'express';
import { StreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/streamableHttp.js';
import { renderTemplate } from '../utils/template-renderer.js';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';

export function homeRoute(port: string | number) {
  return async (_req: Request, res: Response) => {
    const html = renderTemplate(port);
    res.setHeader('Content-Type', 'text/html');
    res.send(html);
  };
}

export function mcpGetRoute() {
  return async (_req: Request, res: Response) => {
    res.status(200).json({ status: 'success' });
  };
}

export function mcpPostRoute(server: McpServer) {
  return async (req: Request, res: Response) => {
    try {
      const transport = new StreamableHTTPServerTransport({
        sessionIdGenerator: undefined,
      });

      res.on('close', () => {
        transport.close();
        server.close();
      });

      await server.connect(transport);
      await transport.handleRequest(req, res, req.body);
    } catch (error) {
      console.error('Error handling request:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  };
}