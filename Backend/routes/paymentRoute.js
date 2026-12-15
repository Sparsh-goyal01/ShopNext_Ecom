const express = require("express");
const router = express.Router();
const { createOrder } = require("../controllers/paymentController.js");
const { verifyPayment } = require("../controllers/paymentController.js");

router.route("/order").post(createOrder);
router.route("/payment/verify").post(verifyPayment);

module.exports = router;
