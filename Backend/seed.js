require("dotenv").config({ path: require("path").resolve(__dirname, ".env") });

const mongoose = require("mongoose");
const cloudinary = require("./config/cloudinary");
const Product = require("./model/product");
const User = require("./model/User");
const Order = require("./model/order");

const seedAccountDetails = [
  {
    name: "Sparsh Goyal",
    email: "sparsh.act@gmail.com",
    password: "12345678",
    role: "admin",
    verified: true,
  },
  {
    name: "Tisha Oberoi",
    email: "edgescribens@gmail.com",
    password: "12345678",
    role: "user",
    verified: true,
  },
  {
    name: "Pari Maheshwari",
    email: "parimaheshwari8247@gmail.com",
    password: "12345678",
    role: "user",
    verified: true,
  },
];

const seedProductDetails = [
  {
    name: "Wireless Headphones",
    description: "Comfortable over-ear headphones with wireless connectivity.",
    price: 89.99,
    category: "Electronics",
    productImageUrl:
      "https://placehold.co/600x600/png?text=Wireless+Headphones",
    Stock: 25,
    reviewSpecs: [
      { customerIndex: 0, rating: 5, comment: "Clear sound and comfortable fit." },
      { customerIndex: 1, rating: 4, comment: "Great headphones for the price." },
    ],
  },
  {
    name: "Mechanical Keyboard",
    description: "A compact mechanical keyboard for work and gaming.",
    price: 74.5,
    category: "Electronics",
    productImageUrl:
      "https://placehold.co/600x600/png?text=Mechanical+Keyboard",
    Stock: 18,
    reviewSpecs: [
      { customerIndex: 0, rating: 5, comment: "Responsive keys and a solid build." },
    ],
  },
  {
    name: "Everyday Backpack",
    description: "A durable backpack with room for daily essentials.",
    price: 49.99,
    category: "Fashion",
    productImageUrl:
      "https://placehold.co/600x600/png?text=Everyday+Backpack",
    Stock: 32,
    reviewSpecs: [],
  },
  {
    name: "Ceramic Coffee Mug",
    description: "A reusable ceramic mug for coffee, tea, or hot chocolate.",
    price: 14.99,
    category: "Home",
    productImageUrl: "https://placehold.co/600x600/png?text=Coffee+Mug",
    Stock: 50,
    reviewSpecs: [
      { customerIndex: 1, rating: 4, comment: "A nice mug for everyday use." },
    ],
  },
  {
    name: "Running Shoes",
    description: "Lightweight running shoes designed for everyday comfort.",
    price: 69.99,
    category: "Fashion",
    productImageUrl: "https://placehold.co/600x600/png?text=Running+Shoes",
    Stock: 20,
    reviewSpecs: [],
  },
];

const seedOrderSpecs = [
  {
    customerIndex: 0,
    paymentId: "seed-payment-pending-001",
    paymentStatus: "pending",
    method: "cash_on_delivery",
    orderStatus: "pending",
    items: [
      { productName: "Wireless Headphones", quantity: 1 },
      { productName: "Ceramic Coffee Mug", quantity: 2 },
    ],
  },
  {
    customerIndex: 1,
    paymentId: "seed-payment-shipped-002",
    paymentStatus: "completed",
    method: "card",
    orderStatus: "shipped",
    items: [
      { productName: "Mechanical Keyboard", quantity: 1 },
      { productName: "Everyday Backpack", quantity: 1 },
    ],
  },
  {
    customerIndex: 0,
    paymentId: "seed-payment-delivered-003",
    paymentStatus: "completed",
    method: "card",
    orderStatus: "delivered",
    deliveredAt: new Date("2025-01-15T12:00:00.000Z"),
    items: [{ productName: "Running Shoes", quantity: 2 }],
  },
  {
    customerIndex: 1,
    paymentId: "seed-payment-cancelled-004",
    paymentStatus: "pending",
    method: "cash_on_delivery",
    orderStatus: "cancelled",
    cancelledAt: new Date("2025-02-01T12:00:00.000Z"),
    items: [{ productName: "Ceramic Coffee Mug", quantity: 1 }],
  },
];

async function saveSeedUser(details) {
  let user = await User.findOne({ email: details.email }).select("+password");

  if (!user && details.role === "admin") {
    user = await User.findOne({ email: "seed-owner@shopnext.local" }).select(
      "+password"
    );
  }

  if (!user) {
    user = new User({ ...details, verified: true });
  } else {
    user.name = details.name;
    user.email = details.email;
    user.password = details.password;
    user.role = details.role;
    user.verified = true;
  }

  await user.save();
  return user;
}

async function uploadSeedProductImage(product) {
  const publicId = product.name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

  try {
    const result = await cloudinary.uploader.upload(product.productImageUrl, {
      folder: "shopnext/seed-products",
      public_id: publicId,
      overwrite: true,
      resource_type: "image",
    });

    return result.secure_url;
  } catch (error) {
    throw new Error(
      `Cloudinary image upload failed for "${product.name}": ${error.message}`
    );
  }
}

async function seedDatabase() {
  if (!process.env.DB_URI) {
    throw new Error("DB_URI is missing. Add it to Backend/.env before seeding.");
  }

  const missingCloudinarySettings = [
    "CLOUDINARY_CLOUD_NAME",
    "CLOUDINARY_API_KEY",
    "CLOUDINARY_API_SECRET",
  ].filter((setting) => !process.env[setting]);
  if (missingCloudinarySettings.length) {
    throw new Error(
      `Missing Cloudinary settings in Backend/.env: ${missingCloudinarySettings.join(", ")}`
    );
  }

  await mongoose.connect(process.env.DB_URI);

  const [admin, ...customers] = await Promise.all(
    seedAccountDetails.map(saveSeedUser)
  );

  const productsByName = new Map();
  for (const details of seedProductDetails) {
    const cloudinaryImageUrl = await uploadSeedProductImage(details);
    const reviews = details.reviewSpecs.map((review) => {
      const customer = customers[review.customerIndex];
      return {
        user: customer._id,
        name: customer.name,
        rating: review.rating,
        comment: review.comment,
      };
    });
    const ratings = reviews.length
      ? reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length
      : 0;
    const { reviewSpecs, ...productDetails } = details;

    const product = await Product.findOneAndUpdate(
      { name: productDetails.name, user: admin._id },
      {
        $set: {
          ...productDetails,
          productImageUrl: cloudinaryImageUrl,
          reviews,
          ratings,
          numOfReviews: reviews.length,
          user: admin._id,
        },
      },
      {
        upsert: true,
        returnDocument: "after",
        runValidators: true,
        setDefaultsOnInsert: true,
      }
    );
    productsByName.set(product.name, product);
  }

  for (const details of seedOrderSpecs) {
    const customer = customers[details.customerIndex];
    const products = details.items.map((item) => ({
      product: productsByName.get(item.productName)._id,
      quantity: item.quantity,
    }));
    const totalPrice = details.items.reduce(
      (total, item) =>
        total + productsByName.get(item.productName).price * item.quantity,
      0
    );
    const shippingInfo = {
      address: "123 Example Street",
      city: "Testville",
      state: "Test State",
      country: "Test Country",
      pinCode: 12345,
      phoneNo: 5550100 + details.customerIndex,
    };
    const orderDetails = {
      user: customer._id,
      products,
      totalPrice,
      shippingInfo,
      paymentInfo: {
        id: details.paymentId,
        paymentStatus: details.paymentStatus,
        method: details.method,
      },
      orderStatus: details.orderStatus,
      ...(details.deliveredAt && { deliveredAt: details.deliveredAt }),
      ...(details.cancelledAt && { cancelledAt: details.cancelledAt }),
    };

    await Order.findOneAndUpdate(
      { user: customer._id, "paymentInfo.id": details.paymentId },
      { $set: orderDetails },
      {
        upsert: true,
        returnDocument: "after",
        runValidators: true,
        setDefaultsOnInsert: true,
      }
    );
  }

  console.log(
    `Seeded ${seedAccountDetails.length} users, ${seedProductDetails.length} products, and ${seedOrderSpecs.length} orders.`
  );
}

seedDatabase()
  .catch((error) => {
    console.error("Seeding failed:", error);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());