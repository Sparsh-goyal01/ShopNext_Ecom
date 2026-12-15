const express = require("express");
const router = express.Router();
const {
  isAuthenticatedUser,
  authorizeRoles,
} = require("../middlewares/auth.js");
const upload = require("../utils/multer.js"); // Specify the destination folder for uploaded files
const {
  getAllProducts,
  getProductDetails,
  createProduct,
  updateProduct,
  deleteProduct,
  createReview,
  getProductReviews,
  deleteReview,
} = require("../controllers/productController.js");

router.route("/products").get(getAllProducts);
router.route("/product/:id").get(getProductDetails);

router
  .route("/admin/product/new")
  .post(
    isAuthenticatedUser,
    authorizeRoles("admin"),
    upload.single("image"),
    createProduct,
  );
router
  .route("/admin/product/:id")
  .put(
    isAuthenticatedUser,
    authorizeRoles("admin"),
    upload.single("image"),
    updateProduct,
  )
  .delete(isAuthenticatedUser, authorizeRoles("admin"), deleteProduct);

//Review Routes
router.route("/review").post(isAuthenticatedUser, createReview);
router.route("/reviews").get(getProductReviews);
router.route("/review").delete(isAuthenticatedUser, deleteReview);

module.exports = router;
