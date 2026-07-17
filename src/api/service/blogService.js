

const blogs = require("../../models/blogModel");
const Redis = require('../../utils/redis');

exports.blogs = async (req, res, next) => {
    try {

        let keyname = `blogs`
        let data = await Redis.getkeydata(keyname);

        // let getseries;
        // Get system's local timezone (where server is running)
        let systemTimeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
        let todayLocal = new Date().toLocaleString("en-GB", { timeZone: systemTimeZone });
        let [day, month, year] = todayLocal.split(",")[0].split("/");
        let todayStr = `${year}-${month.padStart(2, "0")}-${day.padStart(2, "0")}`;

        if (!data) {
            data = await blogs.find({
                status: "checked",
                date: { $lte: todayStr }
            },)
                .sort({ createdAt: -1 })
            console.log("dddddddddd", data);

            if (data.length > 0) {
                let redisdata = await Redis.setkeydata(keyname, data, 60 * 60 * 4);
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
