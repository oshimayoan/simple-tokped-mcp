import 'dotenv/config';
import { createApp } from './server/app.js';

async function main() {
  const { app, port } = createApp();

  const TOKO_SESSION = process.env.TOKO_SESSION || '';

  console.log(`- TOKO_SESSION: ${TOKO_SESSION ? 'Set' : 'Not set'}`);
  console.log(`- Port: ${port}`);

  app.listen(port, () => {
    console.log(`Tokopedia MCP Server running on HTTP port ${port}`);
  });
}

main().catch((error) => {
  console.error('Fatal error in main():', error);
  process.exit(1);
});
