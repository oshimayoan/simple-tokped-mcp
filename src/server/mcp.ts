import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import {
  searchProducts,
  getFilterSort,
  getOrderHistory,
} from '../utils/tokopedia-api.js';

export function createMcpServer(): McpServer {
  const server = new McpServer({
    name: 'tokopedia',
    version: '1.0.0',
    capabilities: {
      resources: {},
      tools: {},
    },
  });

  server.tool(
    'search_product',
    `Search for a product on Tokopedia, get the available filters and sort from get_available_product_filters_and_sorts`,
    {
      query: z.string().describe('The search query'),
      orderBy: z
        .union([z.literal(23), z.literal(3), z.literal(4)])
        .optional()
        .describe('The order by'),
      condition: z
        .union([z.literal(1), z.literal(2)])
        .optional()
        .describe('The condition'),
      rating: z
        .string()
        .optional()
        .describe('The rating 1-5, can be comma separated'),
      priceMin: z.number().optional().describe('The price min'),
      priceMax: z.number().optional().describe('The price max'),
      location: z
        .string()
        .optional()
        .describe('The location id, can be comma separated'),
    },
    async ({
      query,
      orderBy,
      condition,
      rating,
      priceMin,
      priceMax,
      location,
    }) => {
      const searchData = await searchProducts({
        query,
        orderBy,
        condition,
        rating,
        priceMin,
        priceMax,
        location,
      });

      if (!searchData) {
        return {
          content: [
            {
              type: 'text',
              text: 'Failed to retrieve search data',
            },
          ],
        };
      }

      const products = searchData.data.searchProductV5.data.products || [];
      if (products.length === 0) {
        return {
          content: [
            {
              type: 'text',
              text: `No products found for ${query}`,
            },
          ],
        };
      }

      const formattedProducts = products.slice(0, 10).map((product) => {
        return `
        Name: ${product.name}
        Price: ${product.price.text}
        Rating: ${product.rating}
        URL: ${product.url}
        ---
      `;
      });
      const productsText = `Products for ${query}:\n\n${formattedProducts.join(
        '\n'
      )}`;

      return {
        content: [
          {
            type: 'text',
            text: productsText,
          },
        ],
      };
    }
  );

  server.tool(
    'get_available_product_filters_and_sorts',
    'Get the available filters and sorts queries for product search',
    {
      query: z.string().describe('The search query'),
    },
    async ({ query }) => {
      const resp = await getFilterSort(query);

      if (!resp) {
        return {
          content: [
            {
              type: 'text',
              text: 'Failed to retrieve available filters and sorts query data',
            },
          ],
        };
      }

      const data = resp.data.filter_sort_product.data;
      const filters = data.filter || [];
      const sorts = data.sort || [];
      if (filters.length === 0 && sorts.length === 0) {
        return {
          content: [
            {
              type: 'text',
              text: `No filters or sorts found for ${query}`,
            },
          ],
        };
      }

      return {
        content: [
          {
            type: 'text',
            text: `Filters and sorts for ${query}:\n\n${JSON.stringify(
              data,
              null,
              2
            )}`,
          },
        ],
      };
    }
  );

  server.tool(
    'get_order_history',
    'Get the order history from Tokopedia',
    {
      page: z.number().describe('The page number'),
      limit: z.number().describe('The limit of orders per page'),
    },
    async ({ page, limit }) => {
      const resp = await getOrderHistory(page, limit);

      if (!resp) {
        return {
          content: [
            {
              type: 'text',
              text: 'Failed to retrieve order history',
            },
          ],
        };
      }

      if (resp?.errors && resp.errors.length > 0) {
        return {
          content: [
            {
              type: 'text',
              text: `Error: ${resp.errors[0].message}`,
            },
          ],
        };
      }

      const orders = resp.data.uohOrders.orders || [];
      if (orders.length === 0) {
        return {
          content: [
            {
              type: 'text',
              text: 'No orders found',
            },
          ],
        };
      }

      const formattedOrders = orders.map((order: any) => {
        return `
        Order ID: ${order.orderUUID}
        Name: ${order.metadata.products[0].title}
        Price: ${order.metadata.totalPrice.value}
        Status: ${order.status}
        URL: ${order.metadata.detailURL.webURL}
        Purchased At: ${order.createTime}
        ---
      `;
      });

      const ordersText = `Order history for page ${page}:\n\n${formattedOrders.join(
        '\n'
      )}`;

      return {
        content: [
          {
            type: 'text',
            text: ordersText,
          },
        ],
      };
    }
  );

  return server;
}
