const { SitemapStream, streamToPromise } = require('sitemap');
const { createWriteStream } = require('fs');

async function generate() {
    const sitemap = new SitemapStream({ hostname: 'https://zylowhub.com' });

    sitemap.write({ url: '/', changefreq: 'daily', priority: 1.0 });
    sitemap.write({ url: '/buy', changefreq: 'weekly' });
    sitemap.write({ url: '/sell', changefreq: 'weekly' });
    sitemap.write({ url: '/login' });
    // Add more pages you have

    sitemap.end();

    streamToPromise(sitemap).then((data) => {
        createWriteStream('./public/sitemap.xml').write(data);
    });
}

generate();
