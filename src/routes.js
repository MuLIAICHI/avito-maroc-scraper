import { createCheerioRouter } from '@crawlee/cheerio';
import { Actor } from 'apify';

// Shared state so main.js can pass maxItems to the handler
export const state = { maxItems: 100, itemsScraped: 0 };

export const router = createCheerioRouter();

router.addDefaultHandler(async ({ enqueueLinks, log, request, $, pushData }) => {
    log.info(`Processing page: ${request.url}`);

    const nextDataStr = $('#__NEXT_DATA__').html();
    if (nextDataStr) {
        log.info(`Extracted __NEXT_DATA__ string length: ${nextDataStr.length}`);
        try {
            const data = JSON.parse(nextDataStr);
            
            const state = data?.props?.pageProps?.initialReduxState || data?.props?.pageProps?.apolloState || data?.props?.pageProps;
            const adInfo = state?.ad?.view?.adInfo;

            if (adInfo && adInfo.subject) {
               // We are on a detail page — check item limit first
               if (state.itemsScraped >= state.maxItems) {
                   log.info(`Reached maxItems limit (${state.maxItems}), stopping.`);
                   await Actor.exit();
                   return;
               }

               log.info(`Scraping ad: ${adInfo.subject} (${state.itemsScraped + 1}/${state.maxItems})`);
               
               const attributes = {};
               if (adInfo.params) {
                   const addParams = (paramsArray) => {
                       if (Array.isArray(paramsArray)) {
                           paramsArray.forEach(p => {
                               if (p.label) {
                                   attributes[p.label] = p.value || true;
                               }
                           });
                       }
                   };
                   addParams(adInfo.params.primary);
                   addParams(adInfo.params.secondary);
                   addParams(adInfo.params.extra);
               }

               const images = (adInfo.images || []).map(img => {
                   if (typeof img === 'string') return img;
                   return img?.paths?.fullHd || img?.paths?.standard || img?.url;
               }).filter(Boolean);

               const result = {
                   url: request.url,
                   id: adInfo.id,
                   title: adInfo.subject || adInfo.title || '',
                   price: adInfo.price?.value || null,
                   currency: adInfo.price?.currency || 'DH',
                   location: {
                       city: adInfo.location?.city?.name || '',
                       area: adInfo.location?.area?.name || '',
                   },
                   attributes,
                   description: adInfo.description || '',
                   images,
                   scrapedAt: new Date().toISOString(),
               };

               await pushData(result);
               state.itemsScraped++;
               return; // Done scraping the detail page
            }
        } catch (e) {
            log.error(`Failed to parse __NEXT_DATA__ on ${request.url}: ${e.message}`);
        }
    }

    // Try to enqueue listing details
    const listingLinks = await enqueueLinks({
        selector: 'a[href*="/fr/"]', // Broad selector for listings
        label: 'default',
        transformRequestFunction: (req) => {
            // Filter out pagination links so they don't get handled as listings
            if (req.url.includes('?o=')) return false;
            // Also avoid store links
            if (req.url.includes('/boutique/')) return false;
            return req;
        },
    });

    log.info(`Enqueued ${listingLinks.processedRequests.length} detail pages`);

    // Enqueue pagination
    await enqueueLinks({
        selector: 'a[href*="?o="]', // Pagination links
        label: 'default',
    });
});

