const exprsss = require("express");
const router = exprsss.Router();

const {
  createOrder,
  getOrder,
  getMyOrders,
  getAllOrders,
  updateStatus,
  deleteOrder,
} = require("../controllers/orderController.js");
const { isAuthenticatedUser, authorizeRoles } = require("../middlewares/auth.js");


router.route("/order/new").post(isAuthenticatedUser, createOrder);
router.route("/order/:id").get(isAuthenticatedUser, getOrder);
router.route("/orders/me").get(isAuthenticatedUser, getMyOrders);
router.route("/admin/orders").get(isAuthenticatedUser, authorizeRoles("admin"), getAllOrders);
router.route("/admin/order/:id").put(isAuthenticatedUser, authorizeRoles("admin"), updateStatus).delete(isAuthenticatedUser, authorizeRoles("admin"), deleteOrder);
module.exports = router;
