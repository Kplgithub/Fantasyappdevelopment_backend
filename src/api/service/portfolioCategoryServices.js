const portfolioCategoryModel = require("../../models/portfolioCategoryModel");
const Redis = require("../../utils/redis");

exports.getPortfolioCategories = async () => {
  try {
    const keyname = "portfolioCategories";

    let data = await Redis.getkeydata(keyname);

    if (!data) {
      data = await portfolioCategoryModel
        .find({ status: "active" })
        .select("categoryId name description")
        .sort({ name: 1 });

      if (data.length > 0) {
        await Redis.setkeydata(keyname, data, 60 * 60 * 4);
      }
    }

    const formattedData = data.map((category) => ({
      id: category.categoryId,
      categoryId: category.categoryId,
      name: category.name,
      description: category.description,
      value: category.categoryId,
      label: category.name,
    }));

    return {
      success: true,
      message: "Portfolio categories retrieved successfully",
      data: formattedData,
      count: formattedData.length,
    };
  } catch (error) {
    console.log("Portfolio Category Service Error:", error);

    return {
      success: false,
      message: "Failed to retrieve portfolio categories",
      error: error.message,
    };
  }
};