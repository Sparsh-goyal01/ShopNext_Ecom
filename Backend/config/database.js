require('dotenv').config({ path: ".env" });
const mongoose = require("mongoose");
const connectDB = async () => {
  try {
    await mongoose.connect(process.env.DB_URI).then((data) => {
      console.log(`Mongo Db connected with server ${data.connection.host}`);
    });
  } catch (error) {
    console.error("MongoDB not connected", error.message);
    process.exit(1);
  }
};

module.exports = connectDB;
