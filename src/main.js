/**
 * This template is a production ready boilerplate for developing with `PlaywrightCrawler`.
 * Use this to bootstrap your projects using the most up-to-date code.
 * If you're looking for examples or want to learn more, see README.
 */

// For more information, see https://crawlee.dev
import { CheerioCrawler } from '@crawlee/cheerio';
// For more information, see https://docs.apify.com/sdk/js
import { Actor } from 'apify';

// this is ESM project, and as such, it requires you to specify extensions in your relative imports
// read more about this here: https://nodejs.org/docs/latest-v18.x/api/esm.html#mandatory-file-extensions
import { router, state } from './routes.js';

// Initialize the Apify SDK
await Actor.init();

const { 
    startUrls = ['https://www.avito.ma/fr/maroc/voitures-à_vendre'],
    maxItems = 100,
    proxyConfiguration: proxyConfig 
} = (await Actor.getInput()) ?? {};

// Share maxItems with the router so it can enforce the item limit
state.maxItems = maxItems;

const proxyConfiguration = await Actor.createProxyConfiguration(proxyConfig);

const crawler = new CheerioCrawler({
    proxyConfiguration,
    requestHandler: router,
    maxRequestsPerCrawl: maxItems + 50,
});

await crawler.run(startUrls);

// Exit successfully
await Actor.exit();
