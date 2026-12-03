import express from "express";
import {
  getAdminInvoices,
  getAdminOverview,
  getAdminUsers,
} from "../controllers/adminController.js";
import {
  createAdminIntegration,
  deleteAdminIntegration,
  listAdminIntegrations,
  revealAdminIntegrationWebhookSecret,
  updateAdminIntegration,
} from "../controllers/adminIntegrationController.js";
import { requireAdmin } from "../middleware/requireAdmin.js";
import { requireAuth } from "../middleware/requireAuth.js";

const adminRouter = express.Router();

adminRouter.use(requireAuth, requireAdmin);
adminRouter.get("/overview", getAdminOverview);
adminRouter.get("/users", getAdminUsers);
adminRouter.get("/invoices", getAdminInvoices);
adminRouter.get("/integrations", listAdminIntegrations);
adminRouter.post("/integrations", createAdminIntegration);
adminRouter.patch("/integrations/:id", updateAdminIntegration);
adminRouter.get(
  "/integrations/:id/webhook-secret",
  revealAdminIntegrationWebhookSecret
);
adminRouter.delete("/integrations/:id", deleteAdminIntegration);

export default adminRouter;
