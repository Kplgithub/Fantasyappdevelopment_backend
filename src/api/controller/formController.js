const { json, status } = require('express/lib/response');
const formService = require('../service/formService');

exports.getFormData = async (req, res) => {
    try {
        const result = await formService.getFormData(req, res);
        console.log(result, "uifgvfivgdvid")

        if (result.success === true) {
            return res.status(200).json({
                status: result.success,
                data: result.data
            })
        } else {
            return res.status(400).json({
                status: result.success,
                data: []
            })
        }
    } catch (error) {
        console.log(error);
        res.json({
            status: 500,
            message: "Something Went Wrong"
        })


    }
}