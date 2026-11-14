const blogs = require("../../models/blogModel");
const blogReads = require("../../models/blogReadModel");
const timezoneCountries = require("../../data/timezoneCountries.json");

// Published blog slugs, refreshed every 10 minutes, so only real posts are counted.
let slugCache = { at: 0, slugs: new Set() };
async function publishedSlugs() {
    if (Date.now() - slugCache.at < 10 * 60 * 1000) return slugCache.slugs;
    const rows = await blogs.find({ status: "checked" }, { pageTitle: 1 }).lean();
    slugCache = {
        at: Date.now(),
        slugs: new Set(rows.map((r) => String(r.pageTitle || "").toLowerCase())),
    };
    return slugCache.slugs;
}

// Simple per-IP limit so nobody can flood the collection. The IP is only held
// in memory for one minute and never saved.
const hits = new Map();
setInterval(() => hits.clear(), 60 * 1000).unref();
function tooMany(req) {
    const ip = String(req.headers["x-forwarded-for"] || req.ip || "").split(",")[0].trim();
    const n = (hits.get(ip) || 0) + 1;
    hits.set(ip, n);
    return n > 120;
}

const BOT_UA = /bot|crawl|spider|slurp|preview|headless|lighthouse|pagespeed|facebookexternalhit|curl|wget|python|axios|node-fetch/i;
const ID = /^[a-z0-9-]{8,64}$/i;

function referrerLabel(ref) {
    if (!ref) return "Direct";
    let host;
    try {
        host = new URL(ref).hostname.replace(/^www\./, "").toLowerCase();
    } catch {
        return "Direct";
    }
    if (!host || host.endsWith("fantasyappdevelopment.com")) return "Internal";
    if (/(^|\.)google\./.test(host)) return "Google";
    if (/(^|\.)bing\.com$/.test(host)) return "Bing";
    if (/duckduckgo\.com$/.test(host)) return "DuckDuckGo";
    if (/yahoo\./.test(host)) return "Yahoo";
    if (/chatgpt\.com$|openai\.com$/.test(host)) return "ChatGPT";
    if (/perplexity\.ai$/.test(host)) return "Perplexity";
    if (/(^|\.)claude\.ai$/.test(host)) return "Claude";
    if (/gemini\.google\.com$/.test(host)) return "Gemini";
    if (/linkedin\.com$|lnkd\.in$/.test(host)) return "LinkedIn";
    if (/facebook\.com$|fb\.com$/.test(host)) return "Facebook";
    if (/(^|\.)t\.co$|twitter\.com$|x\.com$/.test(host)) return "X / Twitter";
    if (/reddit\.com$/.test(host)) return "Reddit";
    return host.slice(0, 80);
}

// POST /blog-read  (sent with navigator.sendBeacon as text/plain, so no CORS preflight)
exports.track = async (req, res) => {
    res.status(204);
    try {
        if (tooMany(req) || BOT_UA.test(req.headers["user-agent"] || "")) return res.end();

        let body = req.body;
        if (typeof body === "string") body = JSON.parse(body || "{}");
        if (!body || typeof body !== "object") return res.end();

        const view = String(body.id || "");
        const visitor = String(body.v || "");
        const slug = String(body.slug || "").toLowerCase().slice(0, 200);
        if (!ID.test(view) || !ID.test(visitor) || !slug) return res.end();
        if (!(await publishedSlugs()).has(slug)) return res.end();

        const seconds = Math.min(Math.max(Math.round(Number(body.t) || 0), 0), 3600);
        const scroll = Math.min(Math.max(Math.round(Number(body.s) || 0), 0), 100);
        const timezone = String(body.tz || "").slice(0, 60);

        await blogReads.updateOne(
            { view },
            {
                $setOnInsert: {
                    visitor,
                    slug,
                    timezone,
                    country: timezoneCountries[timezone] || "Unknown",
                    device: body.d === "mobile" || body.d === "tablet" ? body.d : "desktop",
                    referrer: referrerLabel(String(body.r || "")),
                },
                $max: { seconds, scroll },
            },
            { upsert: true }
        );
    } catch (error) {
        if (error && error.code !== 11000 && !(error instanceof SyntaxError)) console.log("blog-read", error.message);
    }
    res.end();
};
