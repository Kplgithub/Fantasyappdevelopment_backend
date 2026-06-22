const portfolioCategoryServices = require("../service/portfolioCategoryServices");

exports.getPortfolioCategories = async (req, res) => {
    try {
        const result = await portfolioCategoryServices.getPortfolioCategories();
        if (!result.success) {
            return res.status(500).json({
                status: false,
                message: result.message,
                error: result.error,
            });
        }

        return res.status(200).json({
            status: true,
            data: result.data,
        });

    } catch (error) {
        console.log(error);

        return res.status(500).json({
            status: false,
            message: "Internal Server Error",
            error: error.message,
        });
    }
}