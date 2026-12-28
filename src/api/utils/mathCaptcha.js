// Simple number CAPTCHA ("4 + 7 = ?") with no outside service or API key.
// The answer is never sent to the browser: the client gets a signed token
// holding a hash of the answer and an expiry, and sends it back with the form.
const crypto = require("crypto");

const TTL_MS = 30 * 60 * 1000; // a challenge is valid for 30 minutes
const SIGNING_KEY =
    process.env.CAPTCHA_SECRET ||
    process.env.SECRET_TOKEN ||
    process.env.DB_URL ||
    crypto.randomBytes(32).toString("hex");

const usedTokens = new Map(); // token -> expiry, so one solved token can't be replayed

function sign(value) {
    return crypto.createHmac("sha256", SIGNING_KEY).update(value).digest("hex");
}

function newChallenge() {
    const a = crypto.randomInt(1, 10);
    const b = crypto.randomInt(1, 10);
    const expires = Date.now() + TTL_MS;
    const nonce = crypto.randomBytes(8).toString("hex");
    const payload = `${expires}.${nonce}`;
    const token = `${payload}.${sign(`${payload}.${a + b}`)}`;
    return { question: `${a} + ${b} = ?`, token };
}

function verify(token, answer) {
    if (typeof token !== "string" || answer === undefined || answer === null) return false;
    const parts = token.split(".");
    if (parts.length !== 3) return false;
    const [expires, nonce, mac] = parts;
    if (!(Number(expires) > Date.now())) return false;
    // Each challenge gets one try, so answers can't be guessed one by one.
    const now = Date.now();
    for (const [t, exp] of usedTokens) if (exp < now) usedTokens.delete(t);
    if (usedTokens.has(token)) return false;
    if (usedTokens.size > 20000) usedTokens.delete(usedTokens.keys().next().value);
    usedTokens.set(token, Number(expires));

    const given = String(answer).trim();
    if (!/^\d{1,3}$/.test(given)) return false;
    const expected = sign(`${expires}.${nonce}.${Number(given)}`);
    if (mac.length !== expected.length) return false;
    if (!crypto.timingSafeEqual(Buffer.from(mac), Buffer.from(expected))) return false;
    return true;
}

module.exports = { newChallenge, verify };
