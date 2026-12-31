// Blog publish times are entered in India time (IST, UTC+05:30) in the admin.
// `date` is "YYYY-MM-DD"; `schedule` is optional "YYYY-MM-DDTHH:mm" (same day, with a time).
// A blog is live when its status is "checked" and its publish moment has passed.

const IST_OFFSET_MS = 330 * 60 * 1000;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const DATETIME_RE = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/;

// Date -> { date: "YYYY-MM-DD", time: "HH:mm" } in IST.
function istParts(d = new Date()) {
    const s = new Date(d.getTime() + IST_OFFSET_MS).toISOString();
    return { date: s.slice(0, 10), time: s.slice(11, 16) };
}

// "YYYY-MM-DD" or "YYYY-MM-DDTHH:mm" (IST) -> Date, or null.
function fromIst(value) {
    if (!value) return null;
    const v = String(value).trim();
    let iso = null;
    if (DATETIME_RE.test(v)) iso = v.slice(0, 16) + ":00+05:30";
    else if (DATE_RE.test(v)) iso = v + "T00:00:00+05:30";
    if (!iso) return null;
    const t = Date.parse(iso);
    return isNaN(t) ? null : new Date(t);
}

// The moment a blog goes live (null when it has no valid date).
function publishAt(blog) {
    if (!blog) return null;
    if (blog.schedule && DATETIME_RE.test(blog.schedule) && String(blog.schedule).slice(0, 10) === blog.date) {
        return fromIst(blog.schedule);
    }
    return fromIst(blog.date);
}

// "live" | "scheduled" | "draft"
function blogState(blog, now = Date.now()) {
    if (!blog || blog.status !== "checked") return "draft";
    const at = publishAt(blog);
    return at && at.getTime() > now ? "scheduled" : "live";
}

function isLive(blog, now = Date.now()) {
    return blogState(blog, now) === "live";
}

// Build the stored `schedule` from the admin form's date + optional time.
function scheduleFrom(date, time) {
    if (!date || !DATE_RE.test(date)) return "";
    if (!time || !/^\d{2}:\d{2}/.test(time)) return "";
    return `${date}T${String(time).slice(0, 5)}`;
}

// "31 Dec 2026, 10:51 AM" (IST) for display.
function formatIst(d, withTime = true) {
    if (!d) return "";
    const date = d instanceof Date ? d : new Date(d);
    if (isNaN(date.getTime())) return "";
    const opts = { timeZone: "Asia/Kolkata", day: "numeric", month: "short", year: "numeric" };
    if (withTime) Object.assign(opts, { hour: "numeric", minute: "2-digit", hour12: true });
    return date.toLocaleString("en-IN", opts).replace(" am", " AM").replace(" pm", " PM");
}

module.exports = { IST_OFFSET_MS, istParts, fromIst, publishAt, blogState, isLive, scheduleFrom, formatIst };
