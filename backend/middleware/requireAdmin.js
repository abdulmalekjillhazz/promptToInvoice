export function requireAdmin(req, res, next) {
  const configuredEmail = String(
    process.env.ADMIN_EMAIL || process.env.SUPER_ADMIN_EMAIL || ""
  )
    .trim()
    .toLowerCase();

  if (!configuredEmail) {
    return res.status(503).json({
      success: false,
      message: "Admin access is not configured.",
    });
  }

  const requestEmail = String(req.userEmail || "").trim().toLowerCase();
  if (req.userRole !== "admin" || requestEmail !== configuredEmail) {
    return res.status(403).json({
      success: false,
      message: "Administrator access required.",
    });
  }

  return next();
}
