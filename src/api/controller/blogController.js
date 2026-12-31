
const blogs = require("../../models/blogModel");
const { isLive } = require('../../utils/blogTime');
const Redis = require('../../utils/redis');
const blogService = require('../service/blogService');
const industriesModel = require('../../models/industriesModel');

const servicesModel = require('../../models/serviceModel');
const solutionModel = require('../../models/solutionModel')

exports.blogs = async (req, res, next) => {
    try{
        const result = await blogService.blogs(req,res);
        if(result.success== true){
            res.status(200).json({ status: result.success, data: result.data})
        } else {
               res.status(400).json({ status: result.success, data: []})
        }
    }catch(error){
        console.log(error)
        res.json({
            status:false,
            message:"Something Went wrong "
        })
    }
};


exports.user_blogs = async (req, res, next) => {
    try {
        const blogName = req.params.name;

        const keyname = `blogs-${blogName}`;

        let data = await Redis.getkeydata(keyname);

        if (!data) {
            // Escape the slug so it is matched literally, not as a regex pattern.
            const escapedName = blogName.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
            data = await blogs.findOne({
                pageTitle: { $regex: `^${escapedName}$`, $options: "i" }
            }).sort({ createdAt: -1 });

            if (data) {
                await Redis.setkeydata(keyname, data, 60 * 60 * 4);
            }
        }

        // Drafts and posts scheduled for later are not public yet.
        if (data && !isLive(data)) data = null;

        if (!data) {
            return res.status(404).json({
                status: false,
                message: "Blog not found",
                data:[]
            });
        }

         
        return res.json({
            status: true,
            data
                });

    } catch (error) {
        console.log(error);
        next(error);
    }
};

