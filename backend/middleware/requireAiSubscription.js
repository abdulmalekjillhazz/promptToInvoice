import User from "../models/userModel.js";

const PAID_PLANS = new Set(["professional", "enterprise"]);

export async function requireAiSubscription(req, res, next) {
  try {
    const user = await User.findById(req.userId)
      .select("subscriptionPlan subscriptionStatus subscriptionCurrentPeriodEnd")
      .lean();

    const periodEnd = user?.subscriptionCurrentPeriodEnd;
    const periodIsCurrent = !periodEnd || new Date(periodEnd) > new Date();
    const isSubscriber =
      user?.subscriptionStatus === "active" &&
      PAID_PLANS.has(user?.subscriptionPlan) &&
      periodIsCurrent;

    if (!isSubscriber) {
      return res.status(403).json({
        success: false,
        code: "AI_SUBSCRIPTION_REQUIRED",
        message: "An active Professional or Enterprise subscription is required to use AI invoice generation.",
      });
    }

    return next();
  } catch (err) {
    console.error("AI subscription check failed:", err);
    return res.status(503).json({
      success: false,
      message: "Could not verify subscription. Please try again later.",
    });
  }
}
