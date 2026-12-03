import mongoose from "mongoose";

const LOCAL_FALLBACK_URI = "mongodb://127.0.0.1:27017/PromptToInvoice";
const CACHE_KEY = "__promptToInvoiceMongoPromise";

export function getMongoUri(env = process.env) {
  const configured = env.MONGODB_URI?.trim();
  if (configured) return configured;

  const isCloudOrProd = env.NODE_ENV === "production" || Boolean(env.VERCEL);
  if (isCloudOrProd) {
    throw new Error(
      "MONGODB_URI must be configured in production or serverless environments."
    );
  }
  return LOCAL_FALLBACK_URI;
}

export const connectDB = async () => {
  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  if (!globalThis[CACHE_KEY]) {
    const uri = getMongoUri();
    globalThis[CACHE_KEY] = mongoose
      .connect(uri, { serverSelectionTimeoutMS: 10000 })
      .then((conn) => {
        console.log("DB CONNECTED");
        return conn;
      })
      .catch((err) => {
        globalThis[CACHE_KEY] = null;
        console.error("DB connection failed:", err.message);
        throw err;
      });
  }

  return globalThis[CACHE_KEY];
};
