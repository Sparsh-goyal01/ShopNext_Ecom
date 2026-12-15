require("dotenv").config({ path: ".env" });
const Razorpay = require("razorpay");
const crypto = require("crypto");

const catchAsyncError = require("../middlewares/catchAsyncError.js");
const ErrorHandler = require("../utils/errorHandler.js");

// create order
exports.createOrder = catchAsyncError(async (req, res, next) => {
  try {
    const keyId = process.env.RAZORPAY_KEY_ID || process.env.RAZORPAY_API_KEY;
    const keySecret =
      process.env.RAZORPAY_KEY_SECRET || process.env.RAZORPAY_API_SECRET;
    const amount = Number(req.body.amount);

    if (!keyId || !keySecret) {
      return next(new ErrorHandler("Payment gateway is not configured", 503));
    }

    if (!Number.isFinite(amount) || amount <= 0) {
      return next(new ErrorHandler("Please provide a valid payment amount", 400));
    }

    const instance = new Razorpay({
      key_id: keyId,
      key_secret: keySecret,
    });
    const options = {
      amount: Math.round(amount * 100),
      currency: "INR",
      receipt: crypto.randomBytes(10).toString("hex"), // generate a random receipt id
    };
    const order = await instance.orders.create(options);
    res.status(200).json({
      order,
      keyId,
    });
  } catch (error) {
    next(new ErrorHandler(error.message, 500));
  }
});

// verify payment
exports.verifyPayment = catchAsyncError(async (req, res, next) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } =
      req.body;
    const keySecret =
      process.env.RAZORPAY_KEY_SECRET || process.env.RAZORPAY_API_SECRET;

    if (
      !keySecret ||
      !razorpay_order_id ||
      !razorpay_payment_id ||
      !razorpay_signature
    ) {
      return next(new ErrorHandler("Invalid payment verification details", 400));
    }

    const generated_signature = crypto.createHmac(
      "sha256",
      keySecret,
    ).update(razorpay_order_id + "|" + razorpay_payment_id).digest("hex");

    const expectedSignature = Buffer.from(generated_signature, "hex");
    const receivedSignature = Buffer.from(razorpay_signature, "hex");
    if (
      expectedSignature.length === receivedSignature.length &&
      crypto.timingSafeEqual(expectedSignature, receivedSignature)
    ) {
        res.status(200).json({
            success: true,
            message: "Payment verified successfully",
        });
    } else {
        res.status(400).json({
            success: false,
            message: "Payment verification failed",
        });
    }
  } catch (error) {
    next(new ErrorHandler(error.message, 500));
  }
});
