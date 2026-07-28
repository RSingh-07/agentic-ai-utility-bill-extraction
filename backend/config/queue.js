const { Queue } = require("bullmq");

const connection = {
  host: process.env.REDIS_HOST || "localhost",
  port: Number(process.env.REDIS_PORT) || 6379,
};

const billQueue = new Queue("bill-processing", { connection });

module.exports = { billQueue, connection };