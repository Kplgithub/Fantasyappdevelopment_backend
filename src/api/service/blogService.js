

const blogs = require("../../models/blogModel");
const Redis = require('../../utils/redis');
const { isLive, publishAt } = require("../../utils/blogTime");

exports.blogs = async (req, res, next) => {
    try {

        let keyname = `blogs`
        let data = await Redis.getkeydata(keyname);

        if (!data) {
            // Live = published ("checked") and its publish date/time (IST) has passed.
            // Sorted newest publish time first, so a back-dated post sits in its right place.
            const now = Date.now();
            const all = await blogs.find({ status: "checked" }).lean();
            data = all
                .filter((b) => isLive(b, now))
                .sort((a, b) => {
                    const pa = publishAt(a), pb = publishAt(b);
                    const d = (pb ? pb.getTime() : 0) - (pa ? pa.getTime() : 0);
                    return d || new Date(b.createdAt) - new Date(a.createdAt);
                });

            // Cache for up to 4 hours, but expire right when the next scheduled post goes live.
            let ttl = 60 * 60 * 4;
            all.forEach((b) => {
                const at = publishAt(b);
                if (at && at.getTime() > now) ttl = Math.min(ttl, Math.ceil((at.getTime() - now) / 1000) + 5);
            });

            if (data.length > 0) {
                await Redis.setkeydata(keyname, data, Math.max(ttl, 30));
            }
        }

        if (res) {
            return {
                success: true,
                data
            }
        } else {
            return {
                success: true,
                data
            }
        }
    } catch (error) {
        console.log("error", error);
        if (res) {
            next();
        } else {
            return {
                success: false,
                message: error.message,
            }
        }
    }
}
