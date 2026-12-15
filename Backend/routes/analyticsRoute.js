const express = require("express");
const router = express.Router();
const { isAuthenticatedUser, authorizeRoles } = require("../middlewares/auth.js");

const { getAdminStats } = require("../controllers/analyticsController.js");

router.route("/admin/analytics").get(isAuthenticatedUser, authorizeRoles("admin"), getAdminStats);
// router.route("/status/:orderId").get(isAuthenticatedUser, authorizeRoles("admin"), getPaymentStatus);

module.exports = router; 