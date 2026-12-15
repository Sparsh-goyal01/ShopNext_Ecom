require("dotenv").config();
const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
dotenv.config({ path: ".env" });
const cookieParser = require("cookie-parser");
const connectDB = require("./config/database");
const PORT = process.env.PORT || 5000;

const app = express();
app.use(cors(
  {
    origin: ["http://localhost:3000", "https://shopnext.vercel.app", "https://shopnext.netlify.app", "http://localhost:5000", "https://shopnext.onrender.com"],
    methods: ["GET", "POST", "PUT", "DELETE"],
    credentials: true,
  }
));
app.use(express.urlencoded({ extended: true }));
app.set("query parser", "extended");
app.use(express.json());
app.use(cookieParser());
//connect database
connectDB();

//ROUTES
const product = require("./routes/productRoute.js");
const user = require("./routes/userRoute.js");
const order = require("./routes/orderRoute.js");
const payment = require("./routes/paymentRoute.js");
const analytics = require("./routes/analyticsRoute.js");

app.use("/api/v1", product);
app.use("/api/v1", order);
app.use("/api/v1", user);
app.use("/api/v1", payment);
app.use("/api/v1", analytics);

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});

process.on("unhandledRejection", (err) => {
  console.log(`error: ${err.message}`);
  console.log("shutting down the server due to unhandled promise rejection");

  server.close(() => {
    process.exit(1);
  });
});
