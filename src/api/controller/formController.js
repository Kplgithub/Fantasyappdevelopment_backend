const { json, status } = require('express/lib/response');
const formService = require('../service/formService');

exports.getFormData = async (req, res) => {
    try {
        const result = await formService.getFormData(req, res);


        if (result.success === true) {
            return res.status(200).json({
                status: result.success,
                data: result.data
            })
        } else {
            return res.status(400).json({
                status: result.success,
                error: result.message,
                message: result.message,
                data: []
            })
        }
    } catch (error) {
        console.log(error);
        res.status(500).json({
            status: 500,
            error: "Something went wrong. Please try again.",
            message: "Something Went Wrong"
        })


    }
}