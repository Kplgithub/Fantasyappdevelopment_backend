const mongoose = require("mongoose");

exports.showdashboard = async (req, res, next) => {
    try {
        res.locals.message = req.flash();

        res.render("dashboard", {
            sessiondata: req.session.data,
            userdata: req.session.data.permissions,

        });
    } catch (error) {
        next(error);
    }
}