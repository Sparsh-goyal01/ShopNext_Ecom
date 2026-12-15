const crypto = require("crypto");
const User = require("../model/User");
const catchAsyncError = require("../middlewares/catchAsyncError.js");
const sendToken = require("../utils/jwtToken.js");
const sendEmail = require("../utils/sendEmail.js");
const ErrorHandler = require("../utils/errorHandler.js");

const hashVerificationOtp = (otp) =>
  crypto
    .createHmac("sha256", process.env.JWT_SECRET)
    .update(otp)
    .digest();

const sendVerificationOtp = async (user) => {
  const previousOtp = {
    hash: user.emailVerificationOtpHash,
    expires: user.emailVerificationOtpExpires,
    sentAt: user.emailVerificationOtpSentAt,
    attempts: user.emailVerificationOtpAttempts,
  };
  const otp = crypto.randomInt(100000, 1000000).toString();
  user.emailVerificationOtpHash = hashVerificationOtp(otp).toString("hex");
  user.emailVerificationOtpExpires = new Date(Date.now() + 10 * 60 * 1000);
  user.emailVerificationOtpSentAt = new Date();
  user.emailVerificationOtpAttempts = 0;
  await user.save();

  try {
    await sendEmail({
      email: user.email,
      subject: "Your SHOPNEXT Email Verification code",
      message: `Hi ${user.name}, 
      Please find out the verification code to verify your email. 
      your SHOPNEXT verification code: ${otp}. 
      Please enter this code to verify your email address.
      If you didn't request this, please ignore this email. 
      It expires in 10 minutes.
      Thank you for using SHOPNEXT!
      Regards,
      SHOPNEXT Team`,
    });
    // console.log(`Verification code sent to ${user.email}: ${otp}`);
  } catch (error) {
    user.emailVerificationOtpHash = previousOtp.hash;
    user.emailVerificationOtpExpires = previousOtp.expires;
    user.emailVerificationOtpSentAt = previousOtp.sentAt;
    user.emailVerificationOtpAttempts = previousOtp.attempts;
    await user.save();
    throw error;
  }
};

// REGISTER A USER
exports.registerUser = catchAsyncError(async (req, res) => {
  const { name, password } = req.body;
  const email = String(req.body.email || "").trim().toLowerCase();

  if (!email || !password) {
    return res.status(400).json({
      success: false,
      message: "Email and password are required",
    });
  }

  let user = await User.findOne({ email }).select(
    "+password +emailVerificationOtpHash +emailVerificationOtpExpires +emailVerificationOtpSentAt +emailVerificationOtpAttempts",
  );
  let statusCode = 200;

  if (user?.verified) {
    return res.status(400).json({
      success: false,
      message: "User already exists",
    });
  }

  if (user && !(await user.comparePassword(password))) {
    return res.status(401).json({
      success: false,
      message: "Invalid credentials",
    });
  }

  if (!user) {
    if (!name) {
      return res.status(400).json({
        success: false,
        message: "Name is required to create an account",
      });
    }
    user = await User.create({ name, email, password });
    statusCode = 201;
  }

  try {
    await sendVerificationOtp(user);
  } catch (error) {
    console.error("Failed to send verification email:", error.message);
    return res.status(500).json({
      success: false,
      message: "Could not send verification email. Please try registering again.",
    });
  }

  res.status(statusCode).json({
    success: true,
    message: "Verification code sent. Check your email to continue.",
  });
});

// VERIFY USER EMAIL
exports.verifyEmail = catchAsyncError(async (req, res) => {
  const email = String(req.body.email || "").trim().toLowerCase();
  const otp = String(req.body.otp || "").trim();

  if (!email || !/^\d{6}$/.test(otp)) {
    return res.status(400).json({
      success: false,
      message: "Enter a valid email and 6-digit code",
    });
  }

  const user = await User.findOne({ email }).select(
    "+emailVerificationOtpHash +emailVerificationOtpExpires +emailVerificationOtpSentAt +emailVerificationOtpAttempts",
  );
  if (
    !user ||
    user.verified ||
    !user.emailVerificationOtpHash ||
    !user.emailVerificationOtpExpires ||
    user.emailVerificationOtpExpires <= new Date()
  ) {
    return res.status(400).json({
      success: false,
      message: "Verification code is invalid or expired",
    });
  }

  if (user.emailVerificationOtpAttempts >= 5) {
    return res.status(429).json({
      success: false,
      message: "Too many incorrect codes. Sign in again to request a new code.",
    });
  }

  const suppliedOtpHash = hashVerificationOtp(otp);
  const storedOtpHash = Buffer.from(user.emailVerificationOtpHash, "hex");
  const isOtpValid =
    storedOtpHash.length === suppliedOtpHash.length &&
    crypto.timingSafeEqual(storedOtpHash, suppliedOtpHash);

  if (!isOtpValid) {
    await User.updateOne(
      { _id: user._id, verified: false, emailVerificationOtpAttempts: { $lt: 5 } },
      { $inc: { emailVerificationOtpAttempts: 1 } },
    );
    return res.status(400).json({
      success: false,
      message: "Verification code is invalid or expired",
    });
  }

  const verifiedUser = await User.findOneAndUpdate(
    {
      _id: user._id,
      verified: false,
      emailVerificationOtpHash: user.emailVerificationOtpHash,
      emailVerificationOtpExpires: { $gt: new Date() },
      emailVerificationOtpAttempts: { $lt: 5 },
    },
    {
      $set: { verified: true, emailVerificationOtpAttempts: 0 },
      $unset: {
        emailVerificationOtpHash: 1,
        emailVerificationOtpExpires: 1,
        emailVerificationOtpSentAt: 1,
      },
    },
    { new: true },
  );

  if (!verifiedUser) {
    return res.status(400).json({
      success: false,
      message: "Verification code is invalid or expired",
    });
  }

  res.status(200).json({
    success: true,
    message: "Email verified successfully. You can now sign in.",
  });
});

//LOGIN USER
exports.loginUser = catchAsyncError(async (req, res, next) => {
  const email = String(req.body.email || "").trim().toLowerCase();
  const { password } = req.body;

  // CHECKING FOR BOTH PASSWORD AND EMAIL
  if (!email || !password) {
    return next(new ErrorHandler("Enter the valid credentials", 400));
  }
  const user = await User.findOne({ email }).select(
    "+password +emailVerificationOtpHash +emailVerificationOtpExpires +emailVerificationOtpSentAt +emailVerificationOtpAttempts",
  );

  if (!user) {
    return next(new ErrorHandler("Invalid Credentials", 401));
  }

  const isPasswordMatched = await user.comparePassword(password);
  if (!isPasswordMatched) {
    return next(new ErrorHandler("Invalid Credentials", 401));
  }
  if (!user.verified) {
    const otpRecentlySent =
      user.emailVerificationOtpSentAt &&
      Date.now() - user.emailVerificationOtpSentAt.getTime() < 60 * 1000 &&
      user.emailVerificationOtpAttempts < 5;

    if (!otpRecentlySent) {
      try {
        await sendVerificationOtp(user);
      } catch (error) {
        console.error("Failed to send verification email:", error.message);
        return res.status(500).json({
          success: false,
          message: "Could not send verification email. Please try again.",
        });
      }
    }

    return res.status(403).json({
      success: false,
      verificationRequired: true,
      email: user.email,
      message: otpRecentlySent
        ? "A verification code was recently sent. Check your email."
        : "A verification code has been sent to your email.",
    });
  }
  sendToken(user, 200, res);
});

// Get USER details
exports.getUserDetails = catchAsyncError(async (req, res, next) => {
  const user = await User.findById(req.user.id);

  res.status(200).json({
    success: true,
    user,
  });
});

// Update User Password
exports.forgotPassword = catchAsyncError(async (req, res, next) => {
  const user = User.findOne({ email: req.body.email });

  if (!user) {
    return next(new ErrorHandler("User not found", 404));
  }

  const resetToken = user.getResetPasswordToken();

  await user.save({ validateBeforeSave: false });
  const resetPasswordUrl = `${req.protocol}://${req.get("host")}/api/v1/password/reset/${resetToken}`;
  const message = `Your password reset token is :- \n\n ${resetPasswordUrl} \n\n If you have not requested this email then, please ignore it`;

  //SENDING MAIL TO FORGOT THE PASSWORD
  try {
    await sendEmail({
      email: user.email,
      subject: `SHOPNEXT Password Recovery`,
      message,
    });

    res.status(200).json({
      success: true,
      message: `Email sent to ${user.email} successfully`,
    });
  } catch (error) {
    user.resetPasswordToken = undefined;
    user.resetPasswordExpire = undefined;
    await user.save({ validateBeforeSave: false });

    return next(new ErrorHandler(error.message, 500));
  }
});

//RESET PASSWORD
exports.resetPassword = catchAsyncError(async (req, res, next) => {
  // creating token hash
  const resetPasswordToken = crypto
    .createHash("sha256")
    .update(req.params.token)
    .digest("hex");

  const user = await User.findOne({
    resetPasswordToken,
    resetPasswordExpire: { $gt: Date.now() },
  });

  if (!user) {
    return next(
      new ErrorHandler(
        "Reset password token is invalid or has been expired",
        400,
      ),
    );
  }

  if (req.body.password !== req.body.confirmPassword) {
    return next(new ErrorHandler("Password does not a Password", 400));
  }

  user.password = req.body.password;
  user.resetPasswordExpire = undefined;
  user.resetPasswordToken = undefined;

  await user.save();
  sendToken(user, 200, res);
});

//LOGOUT USER
exports.logout = catchAsyncError(async (req, res, next) => {
  res.cookie("token", null, {
    expires: new Date(Date.now()),
    httpOnly: true,
  });

  res.status(200).json({
    success: true,
    message: "Logged Out",
  });
});

// Get single user ------ADMIN--------
exports.getSingleUser = catchAsyncError(async (req, res, next) => {
  const user = await User.findById(req.params.id);

  if (!user) {
    return next(
      new ErrorHandler(`User does not exist with id: ${req.params.id}`, 404),
    );
  }
  res.status(200).json({
    success: true,
    user,
  });
});

// GET ALL USERS FOR ---- ADMIN -----

exports.getAllUsers = catchAsyncError(async (req, res, next) => {
  const users = await User.find();
  const count = users.length;
  res.status(200).json({
    sucess: true,
    count,
    users,
  });
});

// UPDATE USER ROLE -- ADMIN ---
exports.updateUserRole = catchAsyncError(async (req, res, next) => {
  const { role } = req.body;
  if (!["user", "admin"].includes(role)) {
    return next(new ErrorHandler("Please provide a valid user role", 400));
  }
  if (req.user._id.toString() === req.params.id) {
    return next(new ErrorHandler("You cannot change your own role", 400));
  }

  const user = await User.findByIdAndUpdate(
    req.params.id,
    { role },
    {
      new: true,
      runValidators: true,
    },
  ).select("-password");
  if (!user) {
    return next(new ErrorHandler("User not found", 404));
  }
  res.status(200).json({
    success: true,
    user,
  });
});

// DELETE USER -- ADMIN --
exports.deleteUser = catchAsyncError(async (req, res, next) => {
  if (req.user._id.toString() === req.params.id) {
    return next(new ErrorHandler("You cannot delete your own account", 400));
  }

  const user = await User.findById(req.params.id);
  if (!user) {
    return next(new ErrorHandler("User does not exist with this Id", 400));
  }
  await user.deleteOne();
  res.status(200).json({
    success: true,
    message: `User Deleted Successfully`,
  });
});
