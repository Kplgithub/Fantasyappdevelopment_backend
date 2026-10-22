

const adminModel = require("../../models/adminModel");
const blogModel = require("../../models/blogModel");
const CategoryModel = require('../../models/categorymodel')
const Redis = require('../../utils/redis')
const IndexNow = require('../../utils/indexnow')

exports.blogs_page = async (req) => {
    try {
        const data = await CategoryModel.find();
        if (data) {
            return data
        }

    } catch (error) {
        throw error;
    }
}

exports.add_blog_data = async (req) => {
    try {
        console.log(req.body,"jjjjjjjjjjjjjjjjjjjjjj")
        if (req.fileValidationError) {
            return {
                status: false,
                message: req.fileValidationError
            }

        } else {
            let dataObj = req.body;
            if (dataObj) {
                if (req.file) {
                    // if (data[0].image) {
                    //     let filePath = `public/${data[0].image}`;
                    //     if (fs.existsSync(filePath) == true) {
                    //         fs.unlinkSync(filePath);
                    //     };
                    // };
                    dataObj.image = `${req.body?.typename}/${req.file?.filename}`;
                }
                let status = dataObj.status ? "checked" : "unchecked";
                let blog = await blogModel.create({
                    title: dataObj.title,
                    status: status,
                    description: dataObj.description,
                    image: dataObj.image,
                    author: dataObj.author,
                    category: dataObj.category,
                    date: dataObj.date,
                    additionalData: dataObj.additionalData,
                    pageTitle: dataObj?.pageTitle?.trim(),
                    meta: dataObj.meta,
                    titleTag: dataObj.titleTag,
                    faqs: dataObj.faqs
                })
               
             await Redis.deletedata('blogs')
                if (status === "checked") IndexNow.pingBlogs([blog.pageTitle])
                return {
                    status: true,
                    message: "Blog created successfully"
                }
            };
        }
    } catch (error) {
        console.log(error)
        throw error;
    }
};

exports.edit_blog = async (req) => {
    try {
        let id = req.query.Id;
        let data = await blogModel.findById(id)
        let category = await CategoryModel.find()
        if (data) {
            return {
                data: data,
                category: category
            };
        }
        if (!data) {
            return false
        }
    } catch (error) {
        throw error;
    }
};

exports.edit_blog_data = async (req) => {
    try {
        let id = req.query.Id;
        if (req.file) {
            req.body.image = `${req.body?.typename}/${req.file?.filename}`;
        }
       const isChecked = req.body.status === 'true';
const status = isChecked ? 'checked' : 'unchecked';
        const before = await blogModel.findById(id, { pageTitle: 1, status: 1 })
        let data = await blogModel.updateOne({ _id: id }, {
            $set: {
                title: req.body.title,
                status: status,
                description: req.body.description,
                image: req.body.image,
                author: req.body.author,
                category: req.body.category,
                date: req.body.date,
                additionalData: req.body.additionalData,
                pageTitle: req?.body.pageTitle.trim(),
                meta: req.body.meta,
                titleTag: req.body.titleTag,
                faqs: req.body.faqs || []
            },
            new: true
        })
        if (data.modifiedCount == 1) {
            let keyname = `blogs`
            await Redis.deletedata(keyname)
            
            // Clear the specific blog's Redis cache key so changes show immediately
            if (req.body.pageTitle) {
                let individualKey = `blogs-${req.body.pageTitle.trim()}`;
                await Redis.deletedata(individualKey);
            }

            // Ping the live URL, plus the old one if the slug changed or the
            // post was unpublished, so crawlers see the redirect or 404.
            const wasLive = before?.status === "checked"
            if (status === "checked" || wasLive) {
                IndexNow.pingBlogs([
                    status === "checked" && req.body.pageTitle,
                    wasLive && before.pageTitle,
                ])
            }
            
            return {
                status: true,
            };
        }
        if (!data) {
            return {
                status: false,
                message: "Blog not found",
            }
        }
    } catch (error) {
        throw error;
    }
};

exports.delete_blog_data = async (req) => {
    try {
        let id = req.query.Id;
        const before = await blogModel.findById(id, { pageTitle: 1, status: 1 })
        let data = await blogModel.deleteOne({ _id: id })
        if (data.deletedCount == 1) {
            let keyname = `blogs`
            await Redis.deletedata(keyname)
            if (before?.status === "checked") IndexNow.pingBlogs([before.pageTitle])
            return {
                status: true,
            };
        }
        if (!data) {
            return {
                status: false,
                message: "Blog not found",
            }
        }
    } catch (error) {
        throw error;
    }
};
exports.blog_Status_Change = async (req) => {
    try {
        let keyname = `blogs`
        let title = req.body.title;
        const isChecked =
    req.body.status === true ||
    req.body.status === "true" ||
    req.body.status === "on" ||
    req.body.status === "1";


        let status = isChecked ? 'checked' : 'unchecked';
        if (req.file) {
            req.body.image = `${req.body?.typename}/${req.file?.filename}`;
        }
        // Ensure 'status' field exists for old data
        let data = await blogModel.findOne({ title: title });
        if (data && typeof data.status === 'undefined') {
            data.status = status;
            await data.save();
        } else {
            data = await blogModel.findOneAndUpdate(
                { title: title },
                { $set: { status: status } },
                { new: true }
            );
            
        }
        
        if (!data) {
            return {
                status: false,
                message: "Blog not found",
            }
        } else {
            await Redis.deletedata(keyname)
            IndexNow.pingBlogs([data.pageTitle])
            return {
                status: true,
                message: "Blog status updated successfully",
            };
        }
    } catch (error) {
        console.log("sdfgwergergwergwe", error)
        throw error;
    }
};

exports.viewBlog_page_data = async (req) => {
    try {
        const limit = Number(req.body.length || req.query.length) || 10;
        const start = Number(req.body.start || req.query.start) || 0;
        const searchValue = (req.body.search && req.body.search.value) || req.query.search || '';

        const conditions = {};
        if (searchValue && searchValue.trim() !== '') {
            conditions.$or = [
                { title: { $regex: searchValue.trim(), $options: 'i' } },
                { author: { $regex: searchValue.trim(), $options: 'i' } },
                { category: { $regex: searchValue.trim(), $options: 'i' } },
                { description: { $regex: searchValue.trim(), $options: 'i' } }
            ];
        }

        const totalRecords = await blogModel.countDocuments({});
        const totalFiltered = await blogModel.countDocuments(conditions);

        const rows = await blogModel
            .find(conditions)
            .sort({ createdAt: -1 })
            .skip(start)
            .limit(limit);

        const data = rows.map((doc, index) => ({
            newcount: `${start + index + 1}`,
            status: doc.status,
            title: doc.title,
            description: doc.description,
            image: doc.image
                ? `<img src="/${doc.image}" class="w-80px h-80px rounded-10 shadow border border-primary">`
                : "",
            category: doc.category,
            author: doc.author,
            date: doc.date,
            Action: `
                <a class="btn btn-sm text-uppercase mr-2 btn-primary w-35px h-35px"
                   title="Edit"
                   href="/editBlog?Id=${doc._id}">
                    <i class="fas fa-pencil"></i>
                </a>

                <a class="btn btn-sm text-uppercase mr-2 btn-danger w-35px h-35px"
                   onclick="delete_sweet_alert('/deleteBlog?Id=${doc._id}', 'Are you sure you want to delete this data?')"
                   title="Delete">
                    <i class="fal fa-trash-alt"></i>
                </a>
            `
        }));

        return {
            status: true,
            draw: Number(req.body.draw || req.query.draw) || 1,
            recordsTotal: totalRecords,
            recordsFiltered: totalFiltered,
            data
        };
    } catch (error) {
        console.log(error);

        return {
            status: false,
            message: error.message
        };
    }
};