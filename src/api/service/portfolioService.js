
const Redis = require("../../utils/redis");
const PortfolioModel = require('../../models/portfolioModel');

exports.portfolio = async () => {
  try {
    const keyname = "portfolio";

    let data = await Redis.getkeydata(keyname);

    if (!data) {
      data = await PortfolioModel.find()
        .populate("category", "categoryId name description")
        .sort({ createdAt: -1 });

      if (data.length > 0) {
        await Redis.setkeydata(keyname, data, 60 * 60 * 4);
      }
    }

    const formattedData = data.map((item) => ({
      _id: item._id,
      domain: item.domain,
      title: item.title,
      description: item.description,
      technology: item.technology,
      image: item.image,
      category: item.category
        ? {
            id: item.category.categoryId,
            categoryId: item.category.categoryId,
            name: item.category.name,
            description: item.category.description,
          }
        : null,
      createdAt: item.createdAt,
      updatedAt: item.updatedAt,
    }));

    return {
      success: true,
      data: formattedData,
    };
  } catch (error) {
    console.log("Portfolio Service Error:", error);

    return {
      success: false,
      message: "Failed to retrieve portfolio data",
      error: error.message,
    };
  }
};