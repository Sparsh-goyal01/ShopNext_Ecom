const mongoose = require("mongoose");
const validator = require("validator");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, "Plaese enter your name"],
    maxLength: [30, "Can't exceed the limit"],
    minLength: [2, "Enter a Valid Name"],
  },
  email: {
    type: String,
    required: [true, "Plaese enter your email"],
    unique: true,
    lowercase: true,
    trim: true,
    validate: [validator.isEmail, "Please enter valid email"],
  },
  password: {
    type: String,
    required: [true, "Please enter your Password"],
    minLength: [8, "more than 8 characters required"],
    // validator:[validator.isStrongPassword],
    select: false,
  },
  role: {
    type: String,
    default: "user",
  },
  verified: {
    type: Boolean,
    default: false,
  },
  emailVerificationOtpHash: {
    type: String,
    select: false,
  },
  emailVerificationOtpExpires: {
    type: Date,
    select: false,
  },
  emailVerificationOtpSentAt: {
    type: Date,
    select: false,
  },
  emailVerificationOtpAttempts: {
    type: Number,
    default: 0,
    select: false,
  },
  resetPasswordToken: String,
  resetPasswordExpire: Date,
});

// GENERARTING PASSWORD RESET TOKEN
 userSchema.pre("save", async function () {
  if (!this.isModified("password")) {
    return;
  }
  this.password = await bcrypt.hash(this.password, 10); //HASHING THE PASSOWRD
});

// JWT TOKEN
userSchema.methods.getJWTToken = function () {
  return jwt.sign({ id: this._id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE,
  });
};

//COMPARE PASSWORD
userSchema.methods.comparePassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

// GENERARTING PASSWORD RESET TOKEN
userSchema.methods.getResetPasswordToken = function(){
  //Genreating token
  const resetToken = crypto.randomBytes(20).toString("hex");

  //hashing and adding to user schema
  this.resetPasswordToken = crypto
    .createHash("sha256")
    .update(resetToken)
    .digest("hex");

    this.resetPasswordExpire = Date.now() + 15 * 60 * 1000;

    return resetToken;
};


module.exports = mongoose.model("User", userSchema);