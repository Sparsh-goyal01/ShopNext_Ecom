const mongoose = require("mongoose");

const productSchema = new mongoose.Schema({
    name: {
    type: String,
    required: [true, "Please Enter Product Name"],
    trim: true,
  },
  description: {
    type: String,
    required: [true, "Please enter product Description"],
    trim: true,
  },
  price: {
    type: Number,
    required: [true, "Please enter Product Price"],
    maxLength: [8, "Price cannot Exceed 8 figured limit"],
  },
  ratings: {
    type: Number,
    default: 0,
  },
  productImageUrl:
    {
      type: String,
        required: [true, "Please enter Product Image URL"],
    },
  category: {
    type: String,
    required: [true, "Please enter the Product category carefully"],
  },
  Stock: {
    type: Number,
    required: true,
    maxLength: [4, "Stock can't be more than 10K"],
    default: 1,
  },
  numOfReviews: {
    type: Number,
    default: 0,
  },
  reviews: [
    {
      user: {
        type: mongoose.Schema.ObjectId,
        ref: "User",
        required: true,
      },
      name: {
        type: String,
        required: true,
      },
      rating: {
        type: Number,
        required: true,
      },
      comment: {
        type: String,
        required: true,
      },
    },
  ],
  user: {
    type: mongoose.Schema.ObjectId,
    ref: "User",
    required: true,
  },
  createdAt: {
    type: Date,
    default: Date.now(),
  },
}); 


const productModel = mongoose.model("Product", productSchema);
module.exports = productModel;