import mongoose from "mongoose";

const integrationHandoffSchema = new mongoose.Schema(
  {
    codeHash: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    source: {
      type: String,
      default: "hisab",
      trim: true,
    },
    integrationClientId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "IntegrationClient",
      default: null,
      index: true,
    },
    externalRef: {
      type: String,
      default: "",
      trim: true,
    },
    draft: {
      type: mongoose.Schema.Types.Mixed,
      default: null,
    },
    returnUrl: {
      type: String,
      required: true,
    },
    webhookUrl: {
      type: String,
      default: "",
    },
    usedAt: {
      type: Date,
      default: null,
    },
    exchangeExpiresAt: {
      type: Date,
      required: true,
    },
    expiresAt: {
      type: Date,
      required: true,
      index: { expireAfterSeconds: 0 },
    },
  },
  { timestamps: true }
);

const IntegrationHandoff =
  mongoose.models.IntegrationHandoff ||
  mongoose.model("IntegrationHandoff", integrationHandoffSchema);

export default IntegrationHandoff;
