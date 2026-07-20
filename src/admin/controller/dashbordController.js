const mongoose = require("mongoose");
const formModel = require("../../models/formModel");

exports.showdashboard = async (req, res, next) => {
    try {
        res.locals.message = req.flash();
        const formData = await formModel.find({assignedTo:""}).sort({ createdAt: -1 }).lean();
       

        res.render("dashboard", {
            sessiondata: req.session.data,
            userdata: req.session.data.permissions,
            formData: formData.length,

        });
    } catch (error) {
        next(error);
    }
}