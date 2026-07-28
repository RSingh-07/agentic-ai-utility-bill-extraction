require("dotenv").config();
const { Worker } = require("bullmq");
const connectDB = require("../config/db");
const { connection } = require("../config/queue");
const { runFullPipeline } = require("../agents/documentAnalysisAgent");

async function processBillJob(job) {
  const { billId } = job.data;
  console.log(`Picked up job for bill ${billId}`);
  await runFullPipeline(billId);
}

async function startWorker() {
  await connectDB();
  console.log("Worker connected to MongoDB");

  const worker = new Worker("bill-processing", processBillJob, {
    connection,
    concurrency: 3,
  });

  worker.on("completed", (job) => {
    console.log(`Job ${job.id} completed`);
  });

  worker.on("failed", (job, err) => {
    console.error(`Job ${job?.id} failed:`, err.stack);
  });

  console.log("Worker listening for jobs...");
}

startWorker().catch((err) => {
  console.error("Fatal error during worker startup:", err.stack);
  process.exit(1);
});