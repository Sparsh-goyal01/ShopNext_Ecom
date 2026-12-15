const Order = require("../model/order");
const Product = require("../model/product");
const ErrorHandler = require("../utils/errorHandler");
const catchAsyncError = require("../middlewares/catchAsyncError"); // try catch handling
const ApiFeatures = require("../utils/apiFeatures");
const sendEmail = require("../utils/sendEmail");

// create Order
exports.createOrder = catchAsyncError(async (req, res, next) => {
  try {
    const { products, totalPrice, shippingInfo, paymentInfo } = req.body;
    if (!products || !totalPrice || !shippingInfo || !paymentInfo) {
      return next(new ErrorHandler("Please provide all required fields", 400));
    }
    const order = await Order.create({
      products,
      totalPrice,
      shippingInfo,
      paymentInfo,
      user: req.user._id,
    });

    await sendEmail({
      email: req.user.email,
      subject: "Order Confirmation",
      message: `Hi ${req.user.name}, 
      Your order has been successfully placed. 
      Please keep this email for your records.

      Order ID: ${order._id}. 
      Total Price: ${order.totalPrice}.
      Shipping Address:
      ${order.shippingInfo.address}, 
      ${order.shippingInfo.city},${order.shippingInfo.state}
       ${order.shippingInfo.country}.
      Phone Number: ${order.shippingInfo.phoneNo}.
      Shipping Method: ${order.shippingInfo.method}.
      Payment Method: ${order.paymentInfo.method}.
      Estimated Delivery Date: ${new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toLocaleDateString()}.
      
      Thank you for shopping with us!
      If you have any questions, please contact us.
      Regards,
      SHOPNEXT Team`,
    });

    res.status(201).json({
      success: true,
      order,
    });
  } catch (error) {
    return next(new ErrorHandler(error.message, 500));
  }
});

// get my orders
exports.getMyOrders = catchAsyncError(async (req, res, next) => {
  try {
    const orders = await Order.find({ user: req.user._id }).populate(
      "products.product",
      "name productImageUrl",
    );
    res.status(200).json({
      success: true,
      orders,
    });
  } catch (error) {
    return next(new ErrorHandler(error.message, 500));
  }
});

// get Single order
exports.getOrder = catchAsyncError(async (req, res, next) => {
  const order = await Order.findById(req.params.id).populate(
    "user",
    "name email",
  );
  if (!order) {
    return next(new ErrorHandler(`No order Found`, 404));
  }
  res.status(200).json({
    success: true,
    order,
  });
});

// get all orders -- ADMIN
exports.getAllOrders = catchAsyncError(async (req, res, next) => {
  const orders = await Order.find()
    .populate("user", "name email")
    .populate("products.product", "name productImageUrl")
    .sort({ createdAt: -1 });
  let orderCount = orders.length;
  let totalAmount = 0;
  orders.forEach((order) => {
    totalAmount += order.totalPrice;
  });

  res.status(200).json({
    success: true,
    totalAmount,
    orderCount,
    orders,
  });
});

// update order Status
exports.updateStatus = catchAsyncError(async (req, res, next) => {
  const order = await Order.findById(req.params.id);

  if (!order) {
    return next(new ErrorHandler("Order not found", 404));
  }

  const { status } = req.body;

  if (!status) {
    return next(new ErrorHandler("Please provide a status", 400));
  }

  // Allowed statuses
  const allowedStatuses = ["pending", "shipped", "delivered", "cancelled"];

  if (!allowedStatuses.includes(status)) {
    return next(new ErrorHandler("Invalid order status", 400));
  }

  // Get the current order status before updating
  const currentStatus = order.orderStatus;

  // Prevent changes to already delivered or cancelled orders
  if (currentStatus === "delivered") {
    return next(new ErrorHandler("This order has already been delivered", 400));
  }

  if (currentStatus === "cancelled") {
    return next(new ErrorHandler("This order has already been cancelled", 400));
  }

  // Prevent cancellation after shipping
  if (currentStatus === "shipped" && status === "cancelled") {
    return next(
      new ErrorHandler(
        "You cannot cancel an order that has already been shipped",
        400,
      ),
    );
  }

  // Update order status
  order.orderStatus = status;

  if (status === "delivered") {
    order.deliveredAt = Date.now();
  }

  if (status === "cancelled") {
    order.cancelledAt = Date.now();
  }

  await order.save();

  res.status(200).json({
    success: true,
    order,
  });
});

//DELETE ANY ORDER -- means cancel
exports.deleteOrder = catchAsyncError(async (req, res, next) => {
  const order = await Order.findById(req.params.id);
  if (!order) {
    return next(new ErrorHandler(`Order not found`, 404));
  }
  await order.deleteOne();

  res.status(200).json({
    success: true,
  });
});
