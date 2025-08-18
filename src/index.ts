import 'dotenv/config';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/streamableHttp.js';
import { z } from 'zod';
import express, { Request, Response } from 'express';

const TOKOPEDIA_API_BASE = 'https://gql.tokopedia.com/graphql';
const USER_AGENT =
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10.15; rv:142.0) Gecko/20100101 Firefox/142.0';

const TOKO_SESSION = process.env.TOKO_SESSION || '';

// Create server instance
const server = new McpServer({
  name: 'tokopedia',
  version: '1.0.0',
  capabilities: {
    resources: {},
    tools: {},
  },
});

// Helper function for making Tokopedia API requests
async function makeTokopediaRequest<T>(
  url: string,
  operationName:
    | 'SearchProductV5Query'
    | 'FilterSortProductQuery'
    | 'GetOrderHistory',
  query: string,
  variables?: Record<string, any>
): Promise<T | null> {
  const headers: Record<string, string> = {
    'User-Agent': USER_AGENT,
    Accept: '*/*',
    'Content-Type': 'application/json',
    Origin: 'https://www.tokopedia.com',
  };

  // Add session cookie if available from environment
  if (TOKO_SESSION) {
    headers['Cookie'] = TOKO_SESSION;
  }

  const body = {
    operationName,
    query,
    variables,
  };

  try {
    const response = await fetch(url, {
      headers,
      method: 'POST',
      body: JSON.stringify(body),
    });
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    return (await response.json()) as T;
  } catch (error) {
    console.error('Error making Tokopedia request:', error);
    return null;
  }
}

type SearchResponse = {
  data: {
    searchProductV5: {
      __typename: 'SearchProductV5Response';
      header: {
        __typename: 'SearchProductV5Header';
        totalData: number;
        responseCode: number;
        keywordProcess: string;
        keywordIntention: number;
        componentID: string;
        isQuerySafe: boolean;
        additionalParams: string;
        backendFilters: string;
        meta: {
          __typename: 'SearchProductV5Meta';
          dynamicFields: string;
        };
      };
      data: {
        __typename: 'SearchProductV5Data';
        totalDataText: string;
        banner: {
          __typename: 'SearchProductV5Banner';
          position: number;
          text: string;
          applink: string;
          url: string;
          imageURL: string;
          componentID: string;
          trackingOption: number;
        };
        redirection: {
          __typename: 'SearchProductV5Redirection';
          url: string;
        };
        related: {
          __typename: 'SearchProductV5Related';
          relatedKeyword: string;
          position: number;
          trackingOption: number;
          otherRelated: [];
        };
        suggestion: {
          __typename: 'SearchProductV5Suggestion';
          currentKeyword: string;
          suggestion: string;
          query: string;
          text: string;
          componentID: string;
          trackingOption: number;
        };
        ticker: {
          __typename: 'SearchProductV5Ticker';
          oldID: number;
          id: string;
          text: string;
          query: string;
          applink: string;
          componentID: string;
          trackingOption: number;
        };
        violation: {
          __typename: 'SearchProductV5Violation';
          headerText: string;
          descriptionText: string;
          imageURL: string;
          ctaURL: string;
          ctaApplink: string;
          buttonText: string;
          buttonType: string;
        };
        products: {
          __typename: 'searchProductV5Product';
          oldID: number;
          id: string;
          ttsProductID: string;
          name: string;
          url: string;
          applink: string;
          mediaURL: {
            __typename: 'SearchProductV5MediaURL';
            image: string;
            image300: string;
            videoCustom: string;
          };
          shop: {
            __typename: 'SearchProductV5Shop';
            oldID: number;
            id: string;
            ttsSellerID: string;
            name: string;
            url: string;
            city: string;
            tier: number;
          };
          stock: {
            __typename: 'SearchProductV5Stock';
            ttsSKUID: string;
          };
          badge: {
            __typename: 'SearchProductV5Badge';
            oldID: number;
            id: string;
            title: string;
            url: string;
          };
          price: {
            __typename: 'SearchProductV5Price';
            text: string;
            number: number;
            range: string;
            original: string;
            discountPercentage: number;
          };
          freeShipping: {
            __typename: 'SearchProductV5FreeShipping';
            url: string;
          };
          labelGroups: {
            __typename: 'SearchProductV5LabelGroups';
            position: string;
            title: string;
            type: string;
            url: string;
            styles: [];
          }[];
          labelGroupsVariant: [];
          category: {
            __typename: 'SearchProductV5Category';
            oldID: number;
            id: string;
            name: string;
            breadcrumb: string;
            gaKey: string;
          };
          rating: string;
          wishlist: boolean;
          ads: {
            __typename: 'SearchProductV5Ads';
            id: string;
            productClickURL: string;
            productViewURL: string;
            productWishlistURL: string;
            tag: number;
          };
          meta: {
            __typename: 'SearchProductV5ProductMeta';
            oldParentID: number;
            parentID: string;
            oldWarehouseID: number;
            warehouseID: string;
            isImageBlurred: boolean;
            isPortrait: boolean;
          };
        }[];
      };
    };
  };
};

// Register tokopedia tools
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
      .describe('The city or location id, can be comma separated'),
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
    const searchUrl = `${TOKOPEDIA_API_BASE}/SearchProductV5Query`;

    const searchQuery =
      'query SearchProductV5Query($params: String!) {\n  searchProductV5(params: $params) {\n    header {\n      totalData\n      responseCode\n      keywordProcess\n      keywordIntention\n      componentID\n      isQuerySafe\n      additionalParams\n      backendFilters\n      meta {\n        dynamicFields\n        __typename\n      }\n      __typename\n    }\n    data {\n      totalDataText\n      banner {\n        position\n        text\n        applink\n        url\n        imageURL\n        componentID\n        trackingOption\n        __typename\n      }\n      redirection {\n        url\n        __typename\n      }\n      related {\n        relatedKeyword\n        position\n        trackingOption\n        otherRelated {\n          keyword\n          url\n          applink\n          componentID\n          products {\n            oldID: id\n            id: id_str_auto_\n            name\n            url\n            applink\n            mediaURL {\n              image\n              __typename\n            }\n            shop {\n              oldID: id\n              id: id_str_auto_\n              name\n              city\n              tier\n              __typename\n            }\n            badge {\n              oldID: id\n              id: id_str_auto_\n              title\n              url\n              __typename\n            }\n            price {\n              text\n              number\n              __typename\n            }\n            freeShipping {\n              url\n              __typename\n            }\n            labelGroups {\n              position\n              title\n              type\n              url\n              styles {\n                key\n                value\n                __typename\n              }\n              __typename\n            }\n            rating\n            wishlist\n            ads {\n              id\n              productClickURL\n              productViewURL\n              productWishlistURL\n              tag\n              __typename\n            }\n            meta {\n              oldWarehouseID: warehouseID\n              warehouseID: warehouseID_str_auto_\n              componentID\n              __typename\n            }\n            __typename\n          }\n          __typename\n        }\n        __typename\n      }\n      suggestion {\n        currentKeyword\n        suggestion\n        query\n        text\n        componentID\n        trackingOption\n        __typename\n      }\n      ticker {\n        oldID: id\n        id: id_str_auto_\n        text\n        query\n        applink\n        componentID\n        trackingOption\n        __typename\n      }\n      violation {\n        headerText\n        descriptionText\n        imageURL\n        ctaURL\n        ctaApplink\n        buttonText\n        buttonType\n        __typename\n      }\n      products {\n        oldID: id\n        id: id_str_auto_\n        ttsProductID\n        name\n        url\n        applink\n        mediaURL {\n          image\n          image300\n          videoCustom\n          __typename\n        }\n        shop {\n          oldID: id\n          id: id_str_auto_\n          ttsSellerID\n          name\n          url\n          city\n          tier\n          __typename\n        }\n        stock {\n          ttsSKUID\n          __typename\n        }\n        badge {\n          oldID: id\n          id: id_str_auto_\n          title\n          url\n          __typename\n        }\n        price {\n          text\n          number\n          range\n          original\n          discountPercentage\n          __typename\n        }\n        freeShipping {\n          url\n          __typename\n        }\n        labelGroups {\n          position\n          title\n          type\n          url\n          styles {\n            key\n            value\n            __typename\n          }\n          __typename\n        }\n        labelGroupsVariant {\n          title\n          type\n          typeVariant\n          hexColor\n          __typename\n        }\n        category {\n          oldID: id\n          id: id_str_auto_\n          name\n          breadcrumb\n          gaKey\n          __typename\n        }\n        rating\n        wishlist\n        ads {\n          id\n          productClickURL\n          productViewURL\n          productWishlistURL\n          tag\n          __typename\n        }\n        meta {\n          oldParentID: parentID\n          parentID: parentID_str_auto_\n          oldWarehouseID: warehouseID\n          warehouseID: warehouseID_str_auto_\n          isImageBlurred\n          isPortrait\n          __typename\n        }\n        __typename\n      }\n      __typename\n    }\n    __typename\n  }\n}\n';

    const searchParams = `condition=${
      condition ?? ''
    }&device=desktop&enter_method=normal_search&l_name=sre&navsource=&fcity=${location}&ob=${
      orderBy ?? ''
    }&page=1&q=${query ?? ''}&rt=${rating ?? ''}&pmin=${priceMin ?? ''}&pmax=${
      priceMax ?? ''
    }&related=true&rows=60&safe_search=false&sc=&scheme=https&shipping=&show_adult=false&source=search&srp_component_id=02.01.00.00&srp_page_id=&srp_page_title=&st=product&start=0&topads_bucket=true&unique_id=3700f13fd81f0ad3c56a611cdcc51711&user_addressId=&user_cityId=&user_districtId=&user_id=&user_lat=&user_long=&user_postCode=&user_warehouseId=&variants=&warehouses=`;

    const searchData = await makeTokopediaRequest<SearchResponse>(
      searchUrl,
      'SearchProductV5Query',
      searchQuery,
      {
        params: searchParams,
      }
    );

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

type DAChildCategory = {
  key: string;
  value: string;
  name: string;
  icon: string;
  inputType: string;
  totalData: string;
  child: DAChildCategory[];
  isPopular?: boolean;
  __typename: 'DAChildCategory';
};

type DAFilterOptions = {
  name: string;
  Description: string;
  key: string;
  icon: string;
  value: string;
  inputType: string;
  totalData: string;
  valMax: string;
  valMin: string;
  hexColor: string;
  child: DAChildCategory[];
  isPopular: boolean;
  isNew: boolean;
  __typename: 'DAFilterOptions';
};

type DAFilterType = {
  title: string;
  template_name: string;
  search: {
    searchable: number;
    placeholder: string;
    __typename: 'DAFilterSearch';
  };
  options: DAFilterOptions[];
  __typename: 'DAFilterType';
};

type DASortType = {
  name: string;
  key: string;
  value: string;
  inputType: string;
  applyFilter: string;
  __typename: 'DASortType';
};

type GetFilterSortQueryResponse = {
  data: {
    filter_sort_product: {
      data: {
        filter: DAFilterType[];
        sort: DASortType[];
        __typename: 'DynamicAttributeDataType';
      };
      __typename: 'DynamicAttributeType';
    };
  };
};

server.tool(
  'get_available_product_filters_and_sorts',
  'Get the available filters and sorts queries for product search',
  {
    query: z.string().describe('The search query'),
  },
  async ({ query }) => {
    const reqUrl = `${TOKOPEDIA_API_BASE}/FilterSortProductQuery`;

    const reqQuery =
      'query FilterSortProductQuery($params: String!) {  filter_sort_product(params: $params) {    data {      filter {        title        template_name        search {          searchable          placeholder          __typename        }        options {          name          Description          key          icon          value          inputType          totalData          valMax          valMin          hexColor          child {            key            value            name            icon            inputType            totalData            child {              key              value              name              icon              inputType              totalData              child {                key                value                name                icon                inputType                totalData                __typename              }              __typename            }            isPopular            __typename          }          isPopular          isNew          __typename        }        __typename      }      sort {        name        key        value        inputType        applyFilter        __typename      }      __typename    }    __typename  }}';

    const reqParams = `navsource=&q=${query}&source=search_product&st=product&user_addressId=&user_cityId=&user_districtId=&user_lat=&user_long=&user_postCode=&user_warehouseId=&warehouses=`;

    const resp = await makeTokopediaRequest<GetFilterSortQueryResponse>(
      reqUrl,
      'FilterSortProductQuery',
      reqQuery,
      {
        params: reqParams,
      }
    );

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
    const reqUrl = `${TOKOPEDIA_API_BASE}/OrderHistoryQuery`;

    const reqQuery =
      'query GetOrderHistory($VerticalCategory: String!, $Status: String!, $SearchableText: String!, $CreateTimeStart: String!, $CreateTimeEnd: String!, $Page: Int!, $Limit: Int!) {\n  uohOrders(input: {UUID: "", VerticalID: "", VerticalCategory: $VerticalCategory, Status: $Status, SearchableText: $SearchableText, CreateTime: "", CreateTimeStart: $CreateTimeStart, CreateTimeEnd: $CreateTimeEnd, Page: $Page, Limit: $Limit, SortBy: "", IsSortAsc: false}) {\n    orders {\n      orderUUID\n      verticalID\n      verticalCategory\n      userID\n      status\n      verticalStatus\n      searchableText\n      metadata {\n        upstream\n        verticalLogo\n        verticalLabel\n        paymentDate\n        paymentDateStr\n        queryParams\n        listProducts\n        detailURL {\n          webURL\n          webTypeLink\n          __typename\n        }\n        status {\n          label\n          textColor\n          bgColor\n          __typename\n        }\n        products {\n          title\n          imageURL\n          inline1 {\n            label\n            textColor\n            bgColor\n            __typename\n          }\n          inline2 {\n            label\n            textColor\n            bgColor\n            __typename\n          }\n          __typename\n        }\n        otherInfo {\n          actionType\n          appURL\n          webURL\n          label\n          textColor\n          bgColor\n          __typename\n        }\n        totalPrice {\n          value\n          label\n          textColor\n          bgColor\n          __typename\n        }\n        tickers {\n          action {\n            actionType\n            appURL\n            webURL\n            label\n            textColor\n            bgColor\n            __typename\n          }\n          title\n          text\n          type\n          isFull\n          __typename\n        }\n        buttons {\n          Label\n          variantColor\n          type\n          actionType\n          appURL\n          webURL\n          __typename\n        }\n        dotMenus {\n          actionType\n          appURL\n          webURL\n          label\n          textColor\n          bgColor\n          __typename\n        }\n        __typename\n      }\n      createTime\n      createBy\n      updateTime\n      updateBy\n      __typename\n    }\n    totalOrders\n    filtersV2 {\n      label\n      value\n      isPrimary\n      __typename\n    }\n    categories {\n      value\n      label\n      description\n      category_group\n      __typename\n    }\n    dateLimit\n    tickers {\n      action {\n        actionType\n        appURL\n        webURL\n        label\n        textColor\n        bgColor\n        __typename\n      }\n      title\n      text\n      type\n      isFull\n      __typename\n    }\n    __typename\n  }\n}\n';

    const reqVariables = {
      CreateTimeEnd: '',
      CreateTimeStart: '',
      Limit: limit,
      Page: page,
      SearchableText: '',
      Status: '',
      VerticalCategory: '',
    };

    const resp = await makeTokopediaRequest<any>(
      reqUrl,
      'GetOrderHistory',
      reqQuery,
      reqVariables
    );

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

    if (resp?.errors?.length > 0) {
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

async function main() {
  const app = express();
  app.use(express.json());

  const port = process.env.PORT || 3000;

  console.log('Tokopedia MCP Server Configuration:');
  console.log(`- TOKO_SESSION: ${TOKO_SESSION ? 'Set' : 'Not set'}`);
  console.log(`- Port: ${port}`);

  app.get('/', async (_req: Request, res: Response) => {
    const html = `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Tokopedia MCP Server</title>
    <script src="https://cdn.jsdelivr.net/npm/@tailwindcss/browser@4"></script>
</head>
<body class="bg-gray-50 dark:bg-gray-900 min-h-screen transition-colors">
    <div class="container mx-auto px-4 py-8 max-w-4xl">
        <div class="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-8">
            <div class="text-center mb-8">
                <h1 class="text-4xl font-bold text-gray-800 dark:text-gray-100 mb-2">Tokopedia MCP Server</h1>
                <p class="text-xl text-gray-600 dark:text-gray-300">Model Context Protocol server for Tokopedia product search</p>
            </div>
            
            <div class="grid md:grid-cols-2 gap-8">
                <div class="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-6">
                    <h2 class="text-2xl font-semibold text-blue-800 dark:text-blue-300 mb-4">Server Information</h2>
                    <ul class="space-y-2 text-gray-700 dark:text-gray-300">
                        <li><strong>Name:</strong> tokopedia</li>
                        <li><strong>Version:</strong> 1.0.0</li>
                        <li><strong>Port:</strong> ${port}</li>
                        <li><strong>MCP Endpoint:</strong> <code class="bg-gray-200 dark:bg-gray-700 px-2 py-1 rounded">/mcp</code></li>
                    </ul>
                </div>
                
                <div class="bg-green-50 dark:bg-green-900/20 rounded-lg p-6">
                    <h2 class="text-2xl font-semibold text-green-800 dark:text-green-300 mb-4">Available Tools</h2>
                    <div class="space-y-3">
                        <div>
                            <h3 class="font-medium text-green-700 dark:text-green-400">search_product</h3>
                            <p class="text-sm text-gray-600 dark:text-gray-400">Search for products on Tokopedia with filters</p>
                        </div>
                        <div>
                            <h3 class="font-medium text-green-700 dark:text-green-400">get_available_product_filters_and_sorts</h3>
                            <p class="text-sm text-gray-600 dark:text-gray-400">Get available filters and sort options</p>
                        </div>
                    </div>
                </div>
            </div>
            
            <div class="mt-8 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg p-6">
                <h2 class="text-2xl font-semibold text-yellow-800 dark:text-yellow-300 mb-4">Setup Instructions</h2>
                <div class="space-y-4 text-gray-700 dark:text-gray-300">
                    <div>
                        <h3 class="font-medium text-yellow-700 dark:text-yellow-400 mb-2">1. Configure MCP Client</h3>
                        <p class="text-sm">Add this server to your MCP client configuration:</p>
                        <pre class="bg-gray-100 dark:bg-gray-800 p-3 rounded mt-2 text-sm overflow-x-auto"><code>{
  "mcpServers": {
    "tokopedia": {
      "url": "http://localhost:${port}/mcp"
    }
  }
}</code></pre>
                    </div>
                    
                    <div>
                        <h3 class="font-medium text-yellow-700 dark:text-yellow-400 mb-2">2. HTTP MCP Connection</h3>
                        <p class="text-sm">For HTTP-based MCP connections, use:</p>
                        <pre class="bg-gray-100 dark:bg-gray-800 p-3 rounded mt-2 text-sm"><code>POST http://localhost:${port}/mcp</code></pre>
                    </div>
                    
                    <div>
                        <h3 class="font-medium text-yellow-700 dark:text-yellow-400 mb-2">3. Usage Example</h3>
                        <p class="text-sm">Use the tools to search Tokopedia products:</p>
                        <ul class="list-disc list-inside text-sm mt-2 space-y-1">
                            <li>Search Tokopedia for "wireless earbuds".</li>
                            <li>Show me the cheapest coffee grinder on Tokopedia.</li>
                            <li>Get my recent Tokopedia purchases.</li>
                            <li>Search Tokopedia for "iphone 13" that is located in sumatera selatan</li>
                        </ul>
                    </div>
                </div>
            </div>
            
            <div class="mt-8 text-center">
                <div class="inline-flex items-center space-x-4">
                    <span class="flex items-center">
                        <div class="w-3 h-3 bg-green-500 rounded-full mr-2"></div>
                        <span class="text-sm text-gray-600 dark:text-gray-400">Server Running</span>
                    </span>
                    <span class="text-gray-400 dark:text-gray-500">|</span>
                    <span class="text-sm text-gray-600 dark:text-gray-400">Ready for MCP connections</span>
                </div>
            </div>
        </div>
    </div>
</body>
</html>`;

    res.setHeader('Content-Type', 'text/html');
    res.send(html);
  });

  app.get('/mcp', async (_req: Request, res: Response) => {
    res.status(200).json({ status: 'success' });
  });

  app.post('/mcp', async (req: Request, res: Response) => {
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
  });

  app.listen(port, () => {
    console.log(`Tokopedia MCP Server running on HTTP port ${port}`);
  });
}

main().catch((error) => {
  console.error('Fatal error in main():', error);
  process.exit(1);
});
