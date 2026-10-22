const axios = require("axios");

// IndexNow tells Bing, Yandex, Seznam, Naver (and through Bing, ChatGPT search
// and Copilot) that a URL changed, so it gets recrawled without anyone
// clicking "Request indexing". The key is public by design: the website
// serves it at https://fantasyappdevelopment.com/<key>.txt.
const SITE_URL = process.env.SITE_URL || "https://fantasyappdevelopment.com";
const INDEXNOW_KEY = process.env.INDEXNOW_KEY || "fbb7e46f7dd31f626ea2a134c3ab68af";

// The website caches blog pages for 5 minutes (ISR), so wait a bit longer
// than that before pinging; otherwise a crawler could fetch the old version.
const PING_DELAY_MS = 6 * 60 * 1000;

const blogUrl = (pageTitle) => `${SITE_URL}/blogs/${encodeURIComponent(pageTitle.trim())}`;

const submit = async (urls) => {
    try {
        const res = await axios.post(
            "https://api.indexnow.org/indexnow",
            {
                host: new URL(SITE_URL).host,
                key: INDEXNOW_KEY,
                keyLocation: `${SITE_URL}/${INDEXNOW_KEY}.txt`,
                urlList: urls,
            },
            { headers: { "Content-Type": "application/json; charset=utf-8" }, timeout: 15000 }
        );
        console.log(`IndexNow: HTTP ${res.status} for`, urls);
    } catch (error) {
        console.log("IndexNow ping failed:", error.response?.status || error.message, urls);
    }
};

// Fire-and-forget: never blocks or fails the admin request.
exports.pingBlogs = (pageTitles) => {
    const slugs = [...new Set(pageTitles.filter(Boolean).map((p) => p.trim()).filter(Boolean))];
    if (slugs.length === 0) return;
    const urls = [...slugs.map(blogUrl), `${SITE_URL}/blogs`, `${SITE_URL}/sitemap.xml`];
    setTimeout(() => submit(urls), PING_DELAY_MS).unref();
};
