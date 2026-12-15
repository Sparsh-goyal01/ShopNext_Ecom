const catchAsyncErrors = require("../middlewares/catchAsyncError.js");
const Order = require("../model/order.js");
const Product = require("../model/product.js");
const User = require("../model/User.js");
const ErrorHandler = require("../utils/errorHandler.js");

// GET ADMIN STATS
exports.getAdminStats = catchAsyncErrors(async (req, res, next) => {
  try {
    const [totalUsers, totalOrders, totalProducts, revenueOrders] =
      await Promise.all([
        User.countDocuments({ role: "user" }),
        Order.countDocuments({}),
        Product.countDocuments({}),
        Order.find({
          $or: [
            { "paymentInfo.paymentStatus": "completed" },
            {
              "paymentInfo.method": "Cash on Delivery",
              orderStatus: "delivered",
            },
          ],
        }).select("totalPrice"),
      ]);

    const totalRevenue = revenueOrders.reduce(
      (acc, order) => acc + order.totalPrice,
      0,
    );
    res.json({
      success: true,
      totalUsers,
      totalOrders,
      totalProducts,
      totalRevenue: totalRevenue,
    });
  } catch (error) {
    return next(new ErrorHandler("Failed to fetch admin stats", 500));
  }
});


