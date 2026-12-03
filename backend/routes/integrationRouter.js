import express from "express";
import { requireIntegrationKey } from "../middleware/requireIntegrationKey.js";
import {
  createIntegrationHandoff,
  exchangeIntegrationHandoff,
  getIntegrationInvoice,
} from "../controllers/integrationController.js";

const integrationRouter = express.Router();

integrationRouter.post("/handoff", requireIntegrationKey, createIntegrationHandoff);
integrationRouter.post("/exchange", exchangeIntegrationHandoff);
integrationRouter.get("/invoices/:id", requireIntegrationKey, getIntegrationInvoice);

export default integrationRouter;
