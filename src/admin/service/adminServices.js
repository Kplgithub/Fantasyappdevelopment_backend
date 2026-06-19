const res = require('express/lib/response');
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const adminModel = require('../../models/adminModel');
const fs = require("fs");

    exports.registerAdminData= async(req)=> {
        try {
            const checkMailId = await adminModel.findOne({ email: req.body.email });
            // console.log("checkMailId....",checkMailId)
            if (checkMailId) {
                return {
                    status: false,
                    message: 'Email Id already Register'
                }
            } else {
                let androidVer = {}
                androidVer.updation_points = '<p>Dinous Tech Pvt.Ltd</p>'
                const salt = bcrypt.genSaltSync(10);
                const hash = bcrypt.hashSync(req.body.password, salt);
                const inserAdmin = new adminModel({
                    name: req.body.name,
                    email: req.body.email,
                    password: hash,
                    androidversion: androidVer
                })
                let saveAdmin = await inserAdmin.save();
                if (saveAdmin) {
                    return {
                        message: "register successfully",
                        status: true
                    }
                }
            }

        } catch (error) {
            throw error;
        }
    }

    exports.loginAdminData= async(req)=> {
        try {
            let whereObj = {
                is_deleted: false,
                email: req.body.email,
            }
            const data = await adminModel.find(whereObj);
            if (data.length == 0) {
                return {
                    message: " Email ID not register ",
                    status: false
                };
            } else {
                const checkPass = bcrypt.compareSync(req.body.password, data[0].password);
                if (!checkPass) {
                    return {
                        message: " Invalid Login...",
                        status: false,
                    };
                } else {
                    return {
                        message: " Admin Login Successfully...",
                        status: true,
                        data: data,
                    };
                }
            }
        } catch (error) {
            throw error;
        }
    }   

    // ------------------------- change password ------------------------
    exports.changePasswordData= async(req)=> {
        try {
            // console.log('--------------------',req.session.data);
            const { current_password, new_password, confirm_password } = req.body;
            if (new_password !== confirm_password) {
                return {
                    message: 'Confirm password and new password are not matched.',
                    status: false,
                };
            }
            const user = await adminModel.findOne({ _id: req.session.data._id });
            // console.log('==============', user);
            if (!user) {
                return {
                    message: 'Invalid Details.',
                    status: false,
                };
            }
            // const checkPass = bcrypt.compareSync(current_password, user.password);
            // console.log('Compare ================',current_password,user.password,bcrypt.compareSync(current_password, user.password));
            if (!(bcrypt.compareSync(current_password, user.password))) {
                return {
                    message: 'Old password does not matched to previous password.',
                    status: false,
                };
            }
            let salt = bcrypt.genSaltSync(10);
            let password = bcrypt.hashSync(new_password, salt);
            const updateUser = await adminModel.findOneAndUpdate({ _id: req.session.data._id }, { password: password }, { new: true });
            return {
                message: 'Password Changed Successfully...!',
                status: true,
            }
        } catch (error) {
            throw error;
        }
    }
    exports.updateProfileData= async(req)=> {
        try {
            // console.log("filename.........",req.file)
            if (req.fileValidationError) {
                return {
                    status: false,
                    message: req.fileValidationError
                }

            } else {
                if (req.body.name && req.body.email && req.body.mobile && req.body.masterpassword) {
                    let obj = req.body
                    const adminDatas = await adminModel.find({ _id: req.params.id });
                    if (adminDatas.length > 0) {
                        if (req.file) {
                            if (adminDatas[0].image) {
                                let filePath = `public${adminDatas[0].image}`;
                                if (fs.existsSync(filePath) == true) {
                                    fs.unlinkSync(filePath);
                                }
                            }
                            obj.image = `/${req.body.typename}/${req.file.filename}`
                        }
                        const updateAdminData = await adminModel.updateOne({ _id: req.params.id }, {
                            $set: obj
                        })
                        if (updateAdminData.modifiedCount > 0) {
                            return {
                                status: true,
                                message: 'admin data successfully update ,please login again--'
                            }
                        } else {
                            let filePath = `public/${req.body.typename}/${req.file.filename}`;
                            if (fs.existsSync(filePath) == true) {
                                fs.unlinkSync(filePath);
                            }
                            return {
                                status: false,
                                message: 'admin data not update..error'
                            }
                        }


                    } else {
                        let filePath = `public/${req.body.typename}/${req.file.filename}`;
                        if (fs.existsSync(filePath) == true) {
                            fs.unlinkSync(filePath);
                        }
                        return {
                            status: false,
                            message: 'admin data not found ..error'
                        }
                    }

                } else {
                    let filePath = `public/${req.body.typename}/${req.file.filename}`;
                    if (fs.existsSync(filePath) == true) {
                        fs.unlinkSync(filePath);
                    }
                    return {
                        status: false,
                        message: 'please proper details..'
                    }
                }
            }
        } catch (error) {
            console.log(error);
        }
    }

