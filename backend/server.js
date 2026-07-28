require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const connectDB = require("./config/db");
const billsRouter = require("./routes/bills");

const app = express();
const PORT = process.env.PORT || 5000;

app.use(express.json());


app.get("/health", (req, res) => {
  res.status(200).json({
    status: "ok",
    mongoState: mongoose.connection.readyState, // 1 = connected
  });
});


app.use("/api/bills", billsRouter);

async function startServer() {
  await connectDB();
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Fatal error during server startup:", err.stack);
  process.exit(1);
});

module.exports = app;