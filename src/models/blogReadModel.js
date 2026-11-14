const mongoose = require('mongoose');
const Schema = mongoose.Schema;

// One document per blog page view. The website updates the same document
// while the reader stays on the page, so `seconds` and `scroll` only grow.
// No IP address, name or email is stored: `visitor` is a random id kept in
// the reader's browser, used only to count unique readers.
let blogReadSchema = new Schema({
    view: { type: String, required: true, unique: true },
    visitor: { type: String, required: true },
    slug: { type: String, required: true },
    seconds: { type: Number, default: 0 },   // active reading time
    scroll: { type: Number, default: 0 },    // how far into the article, 0-100
    country: { type: String, default: 'Unknown' },
    timezone: { type: String, default: '' },
    device: { type: String, default: 'desktop' },
    referrer: { type: String, default: 'Direct' },
}, {
    timestamps: true,
    versionKey: false
});

blogReadSchema.index({ createdAt: -1 });
blogReadSchema.index({ slug: 1, createdAt: -1 });

module.exports = mongoose.model('blog_reads', blogReadSchema);
