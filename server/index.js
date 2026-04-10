const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
require("dotenv").config();

/* FIRST create app */
const app = express();

/*  MIDDLEWARE */
app.use(cors());
app.use(express.json());

/*  ROUTES IMPORT */
const authRoutes = require("./routes/authRoutes");
const transactionRoutes = require("./routes/transactionRoutes");

/*  USE ROUTES AFTER APP */
app.use("/api/auth", authRoutes);
app.use("/api/transactions", transactionRoutes);

/*  MONGODB CONNECT */
mongoose.connect(process.env.MONGO_URI)
  .then(() => {
    console.log("MongoDB Connected ✅");
    app.listen(5004, () => console.log("Server running on 5004 🚀"));
  })
  .catch((err) => {
    console.log("Mongo Error ❌:", err.message);
  });