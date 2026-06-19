const adminServices = require("../service/adminServices");
const adminModel = require("../../models/adminModel");
const mongoose = require("mongoose");
const constent = require("../../config/const_credential");
request = require("request");


exports.registerAdminPage = async (req, res, next) => {
    try {
        res.locals.message = req.flash();
        res.render("admin/registerAdmin", {
            sessiondata: req.session.data,
        });
    } catch (error) {
        next(error);
    }
}

exports.registerAdminData = async (req, res, next) => {
    try {
        const registerData = await adminServices.registerAdminData(req);
        if (registerData.status == false) {
            res.redirect("/register-admin");
        } else if (registerData.status == true) {
            res.redirect("/login-admin");
        }
    } catch (error) {
        //  next(error);
        req.flash("error", "Something went wrong please try again");
        res.redirect("/register-admin");
    }
}
exports.loginAdminPage = async (req, res, next) => {
    try {
        res.locals.message = req.flash();
        res.render('admin/adminLogin');
    } catch (error) {
        next(error)
    }
}

exports.loginAdminData = async (req, res, next) => {
    try {
        res.locals.message = req.flash();
        const loginData = await adminServices.loginAdminData(req);
        if (loginData.status === true) {
            const { password, ...rest } = loginData.data[0]._doc;
            req.session.regenerate(() => {
                req.session.admin = true;
                req.session.data = rest;
                res.redirect(`/showdashboard`);
            });
            // console.log('session data --> ', rest, '<-- session data');
        } else {
            req.flash("error", loginData.message);
            res.redirect(`/login-admin`);
        }
    } catch (error) {
        console.log(error)
        req.flash("error", "Something went wrong please try again");
        res.redirect(`/login-admin`);
    }
}
exports.adminProfilePage = async (req, res, next) => {
    try {
        const adminData = await adminModel.findOne({
            role: req.session.data.role,
        });
        req.session.data = adminData;
        res.locals.message = req.flash();
        res.render("admin/adminProfile", {
            sessiondata: req.session.data,
        });
    } catch (error) {
        console.log(error);
    }
}
exports.updateProfileData = async (req, res, next) => {
    try {
        const updateData = await adminServices.updateProfileData(req);
        if (updateData.status == true) {
            req.flash("success", updateData.message);
            res.redirect("/showdashboard");
        } else {
            req.flash("error", updateData.message);
            res.redirect("/admin-profile-page");
        }
    } catch (error) {
        console.log(error);
    }
}

// ----------------------- logout ----------------------------
exports.logout = async (req, res, next) => {
    try {
        res.locals.message = req.flash();
        req.session.destroy();
        res.clearCookie("url");
        res.redirect("/showdashboard");
    } catch (error) {
        next(error);
    }
}

// ------------------------- change password ------------------------
exports.changePasswordPage = async (req, res, next) => {
    try {
        res.locals.message = req.flash();
        res.render("admin/changePassword", {
            changePasswordData: undefined,
        });
    } catch (error) {
        next(error);
    }
}
exports.changePassword = async (req, res, next) => {
    try {
        res.locals.message = req.flash();
        const changePasswordData = await adminServices.changePasswordData(req);
        if (changePasswordData.status == false) {
            res.render("admin/changePassword", {
                changePasswordData,
            });
        } else if (changePasswordData.status == true) {
            res.redirect("/showdashboard");
        }
    } catch (error) {
        next(error);
    }
}

