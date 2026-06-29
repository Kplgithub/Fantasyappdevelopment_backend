const axios = require("axios");
const formModel = require("../../models/formModel");



exports.getformData = async (req, res, next) => {
    try {

        const recaptchaToken = req.body["g-recaptcha-response"];
        if (!recaptchaToken) {
            return {
                success: false,
                message: "Please complete the CAPTCHA",
            };
        }


        const verificationURL = "https://www.google.com/recaptcha/api/siteverify";

        const captchaResponse = await axios.post(verificationURL, null, {
            params: {
                secret: process.env.SECRETKEY,
                response: recaptchaToken,
            },
        });
        console.log(captchaResponse.data, "hifvvfiv")

        if (!captchaResponse.data.success) {
            return {
                success: false,
                message: "Captcha verification failed",
            };
        }


        if (!req.body.name) {
            return {
                success: false,
                message: "Name is required",
            };
        }

        const savedData = await formModel.create({
            name: req.body.name,
            email: req.body.email || "",
            country: req.body.country || "",
            number: req.body.number || "",
            subject: req.body.subject || "",
            message: req.body.message || "",
            pagefrom: req.body.pagefrom || "",
        });

        console.log("✅ Form Data Saved:", savedData);

        return {
            success: true,
            message: "Form submitted successfully",
        };

    } catch (error) {
        console.error("❌ Form Error:", error.message);
        return {
            success: false,
            message: "Internal server error",
        };
    }
}
