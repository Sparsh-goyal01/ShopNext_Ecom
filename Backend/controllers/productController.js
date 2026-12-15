const Product = require("../model/product.js");
const catchAsyncError = require("../middlewares/catchAsyncError.js");
const ErrorHandler = require("../utils/errorHandler.js");
const cloudinary = require("../config/cloudinary.js");
const apiFeatures = require("../utils/apiFeatures.js");

//CREATE PRODUCT --ADMIN

exports.createProduct = catchAsyncError(async (req, res, next) => {
  req.body.user = req.user.id;

  // Check if file was uploaded
  if (!req.file) {
    return next(new ErrorHandler("Please upload a product image", 400));
  }

  // Upload image directly to Cloudinary from memory
  const result = await new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder: "products" },
      (error, result) => {
        if (error) {
          return reject(error);
        }
        resolve(result);
      },
    );

    stream.end(req.file.buffer);
  });

  console.log("Cloudinary URL:", result.secure_url);

  // Store Cloudinary URL in request body
  req.body.productImageUrl = result.secure_url;

  // Create product
  const product = await Product.create(req.body);

  res.status(201).json({
    success: true,
    product,
  });
});

// FETCH ALL PRODUCTS
exports.getAllProducts = catchAsyncError(async (req, res, next) => {
  const resultPerPage = 8;
  const productsCount = await Product.countDocuments();

  const apiFeature = new apiFeatures(Product.find(), req.query)
    .search()
    .filter()
    .pagination(resultPerPage);

  const products = await apiFeature.query;
  res.status(200).json({
    success: true,
    productsCount,
    products,
  });
});

// Get signle product details
exports.getProductDetails = catchAsyncError(async (req, res, next) => {
  const product = await Product.findById(req.params.id);
  if (!product) {
    return next(new ErrorHandler("Product not found", 404));
  }

  res.status(200).json({
    success: true,
    product,
  });
});

//UPDATE PRODUCT --ADMIN
exports.updateProduct = catchAsyncError(async (req, res, next) => {
  const product = await Product.findById(req.params.id);

  if (!product) {
    return next(new ErrorHandler("Product not found", 404));
  }

  // Upload new image only if provided
  if (req.file) {
    const result = await new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        { folder: "products" },
        (error, result) => {
          if (error) {
            return reject(error);
          }
          resolve(result);
        },
      );

      stream.end(req.file.buffer);
    });

    req.body.productImageUrl = result.secure_url;
  }

  const updatedProduct = await Product.findByIdAndUpdate(
    req.params.id,
    req.body,
    {
      new: true,
      runValidators: true,
    },
  );

  res.status(200).json({
    success: true,
    product: updatedProduct,
  });
});

//Delete product --ADMIN
exports.deleteProduct = catchAsyncError(async (req, res, next) => {
  const product = await Product.findById(req.params.id);
  if (!product) {
    return next(new ErrorHandler("Product not found", 404));
  }

  await product.deleteOne(); // Use deleteOne() instead of remove()
  res.status(200).json({
    success: true,
    message: "Product deleted successfully",
  });
});

// CREATRE NEW REVIEW OR UPDATE THE REVIEW
exports.createReview = catchAsyncError(async (req, res, next) => {
  const { rating, comment, productId } = req.body;
  const review = {
    user: req.user.id,
    name: req.user.name,
    rating: Number(rating),
    comment,
  };

  const product = await Product.findById(productId);
  if (!product) {
    return next(new ErrorHandler(`Product not found or Invalid Id`, 404));
  }
  const isReviewed = product.reviews.find(
    (rev) => rev.user.toString() === req.user._id.toString(),
  );
  if (isReviewed) {
    product.reviews.forEach((rev) => {
      if (rev.user.toString() === req.user._id.toString()) {
        ((rev.rating = rating), (rev.comment = comment));
      }
    });
  } else {
    product.reviews.push(review);
    product.numOfReviews = product.reviews.length;
  }

  let avg = 0;
  product.ratings = product.reviews.forEach((rev) => {
    avg += rev.rating;
  });
  product.ratings = avg / product.reviews.length;

  await product.save({ validateBeforeSave: false });

  res.status(200).json({ success: true });
});

//GET ALL REVIEWS OF A PRODUCT
exports.getProductReviews = catchAsyncError(async (req, res, next) => {
  const product = await Product.findById(req.query.id);
  if (!product) {
    return next(new ErrorHandler(`Product not found`, 400));
  }

  res.status(200).json({
    success: true,
    reviews: product.reviews,
  });
});

// Delete a Review
exports.deleteReview = catchAsyncError(async (req, res, next) => {
  const product = await Product.findById(req.query.productId);
  if (!product) {
    return next(new ErrorHandler(`Product not found`, 400));
  }

  // All reviews are not to be deleted
  const reviews = product.reviews.filter(
    (rev) => rev._id.toString() !== String(req.query.id),
  );

  const avg = reviews.reduce((sum, rev) => sum + rev.rating, 0);
  const ratings = reviews.length ? avg / reviews.length : 0;
  const numOfReviews = reviews.length;
  product.reviews = reviews;
  product.ratings = ratings;
  product.numOfReviews = numOfReviews;
  await product.save({ validateBeforeSave: false });

  res.status(200).json({
    success: true,
    reviews,
  });
});
