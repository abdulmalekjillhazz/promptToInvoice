import express from "express";
import cors from "cors";
import { BACKEND_ROOT } from "./config/env.js";
import { connectDB } from "./config/db.js";
import path from "path";
import fs from "fs";
import { getAllowedOrigins } from "./utils/corsConfig.js";
import authRouter from "./routes/authRouter.js";
import invoiceRouter from "./routes/invoiceRouter.js";
import businessProfileRouter from "./routes/businessProfileRouter.js";
import aiInvoiceRouter from "./routes/aiInvoiceRouter.js";

const app = express();
const port = Number(process.env.PORT) || 4000;
const allowedOrigins = getAllowedOrigins();

// MIDDLEAWARE
app.use(
  cors({
    origin: (origin, callback) => {
      callback(null, !origin || allowedOrigins.has(origin));
    },
    credentials: true,
  }),
);
app.use(express.json({ limit: "20mb" }));
app.use(express.urlencoded({ limit: "20mb", extended: true }));

// ROUTE
const uploadsDir = path.join(BACKEND_ROOT, "uploads");
fs.mkdirSync(uploadsDir, { recursive: true });
app.use(
  "/uploads",
  (req, res, next) => {
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("Content-Security-Policy", "default-src 'none'; sandbox");
    next();
  },
  express.static(uploadsDir)
);

app.use("/api/auth", authRouter);
app.use("/api/invoices", invoiceRouter); // plural
app.use("/api/businessProfile", businessProfileRouter);
app.use("/api/ai", aiInvoiceRouter);

app.get("/", (req, res) => {
  res.send("API WORKING");
});

async function startServer() {
  await connectDB();
  app.listen(port, () => {
    console.log(`Server started on http://localhost:${port}`);
  });
}

startServer().catch((err) => {
  console.error("Server startup failed:", err.message);
  process.exitCode = 1;
});
