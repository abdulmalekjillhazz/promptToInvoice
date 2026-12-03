import express from "express";
import cors from "cors";
import mongoose from "mongoose";
import { BACKEND_ROOT } from "./config/env.js";
import { connectDB } from "./config/db.js";
import path from "node:path";
import fs from "node:fs";
import { fileURLToPath } from "node:url";
import { getAllowedOrigins, isOriginAllowed } from "./utils/corsConfig.js";
import authRouter from "./routes/authRouter.js";
import invoiceRouter from "./routes/invoiceRouter.js";
import businessProfileRouter from "./routes/businessProfileRouter.js";
import aiInvoiceRouter from "./routes/aiInvoiceRouter.js";
import integrationRouter from "./routes/integrationRouter.js";
import adminRouter from "./routes/adminRouter.js";

const app = express();
const port = Number(process.env.PORT) || 4000;
const allowedOrigins = getAllowedOrigins();

app.set("trust proxy", 1);

// MIDDLEWARE
app.use(
  cors({
    origin: (origin, callback) => {
      callback(null, isOriginAllowed(origin, allowedOrigins));
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);
app.use(express.json({ limit: "20mb" }));
app.use(express.urlencoded({ limit: "20mb", extended: true }));

// Serve legacy local uploads only if the folder already exists (never create on read-only serverless FS)
const uploadsDir = path.join(BACKEND_ROOT, "uploads");
if (fs.existsSync(uploadsDir)) {
  app.use(
    "/uploads",
    (req, res, next) => {
      res.setHeader("X-Content-Type-Options", "nosniff");
      res.setHeader("Content-Security-Policy", "default-src 'none'; sandbox");
      next();
    },
    express.static(uploadsDir)
  );
}

app.get("/", (req, res) => {
  res.send("API WORKING");
});

app.get("/api/health", (req, res) => {
  res.status(200).json({
    ok: true,
    status: "ok",
    dbState: mongoose.connection.readyState,
  });
});

async function ensureDatabaseConnection(req, res, next) {
  try {
    await connectDB();
    return next();
  } catch (err) {
    console.error("Database middleware error:", err.message);
    return res.status(503).json({
      success: false,
      message: "Database connection unavailable. Please try again later.",
    });
  }
}

app.use("/api", ensureDatabaseConnection);
app.use("/api/auth", authRouter);
app.use("/api/admin", adminRouter);
app.use("/api/invoices", invoiceRouter); // plural
app.use("/api/businessProfile", businessProfileRouter);
app.use("/api/ai", aiInvoiceRouter);
app.use("/api/integrations", integrationRouter);

async function startServer() {
  await connectDB();
  app.listen(port, () => {
    console.log(`Server started on http://localhost:${port}`);
  });
}

const currentFile = path.resolve(fileURLToPath(import.meta.url));
const entryFile = process.argv[1] ? path.resolve(process.argv[1]) : "";
const isDirectExecution =
  process.platform === "win32"
    ? currentFile.toLowerCase() === entryFile.toLowerCase()
    : currentFile === entryFile;

if (isDirectExecution && !process.env.VERCEL) {
  startServer().catch((err) => {
    console.error("Server startup failed:", err.message);
    process.exitCode = 1;
  });
}

export default app;
