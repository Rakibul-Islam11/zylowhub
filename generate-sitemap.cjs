const { SitemapStream, streamToPromise } = require('sitemap');
const { createWriteStream } = require('fs');

(async () => {
    const sitemap = new SitemapStream({ hostname: 'https://zylowhub.com' });
    const writeStream = createWriteStream('./public/sitemap.xml');

    sitemap.pipe(writeStream);

    // Add routes:
    [
        '/',
        '/buy',
        '/sell',
        '/ads',
        '/login',
        '/register',
        '/terms',
        '/privacy'
    ].forEach((url) => sitemap.write({ url }));

    sitemap.end();
})();
