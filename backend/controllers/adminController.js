import Invoice from "../models/invoiceModel.js";
import User from "../models/userModel.js";

const INVOICE_STATUSES = new Set(["draft", "unpaid", "paid", "overdue"]);

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function getPagination(query) {
  const pageValue = Number.parseInt(query.page, 10);
  const limitValue = Number.parseInt(query.limit, 10);
  const page = Number.isFinite(pageValue) ? Math.max(1, pageValue) : 1;
  const limit = Number.isFinite(limitValue)
    ? Math.min(50, Math.max(1, limitValue))
    : 10;

  return { page, limit, skip: (page - 1) * limit };
}

function sendServerError(res, error, operation) {
  console.error(`${operation} error:`, error);
  return res.status(500).json({
    success: false,
    message: "Unable to load admin data.",
  });
}

export async function getAdminOverview(req, res) {
  try {
    const [
      users,
      invoices,
      paidInvoices,
      openInvoices,
      activeSubscriptions,
      paidVolume,
      latestUsers,
      latestInvoices,
    ] = await Promise.all([
      User.countDocuments(),
      Invoice.countDocuments(),
      Invoice.countDocuments({ status: "paid" }),
      Invoice.countDocuments({ status: { $ne: "paid" } }),
      User.countDocuments({ subscriptionStatus: "active" }),
      Invoice.aggregate([
        { $match: { status: "paid" } },
        {
          $group: {
            _id: { $ifNull: ["$currency", "USD"] },
            total: { $sum: "$total" },
          },
        },
        { $sort: { _id: 1 } },
      ]),
      User.find()
        .select("name email createdAt subscriptionPlan subscriptionStatus")
        .sort({ createdAt: -1 })
        .limit(5)
        .lean(),
      Invoice.find()
        .select("invoiceNumber owner client.name total currency status dueDate createdAt")
        .sort({ createdAt: -1 })
        .limit(6)
        .lean(),
    ]);

    const ownerIds = [
      ...new Set(
        latestInvoices
          .map((invoice) => invoice.owner)
          .filter((owner) => /^[0-9a-fA-F]{24}$/.test(String(owner)))
          .map(String)
      ),
    ];
    const owners = ownerIds.length
      ? await User.find({ _id: { $in: ownerIds } })
          .select("name email")
          .lean()
      : [];
    const ownersById = new Map(owners.map((owner) => [String(owner._id), owner]));

    return res.status(200).json({
      success: true,
      data: {
        stats: {
          users,
          invoices,
          paidInvoices,
          openInvoices,
          activeSubscriptions,
          paidVolume: paidVolume.map(({ _id, total }) => ({
            currency: _id,
            total,
          })),
        },
        latestUsers,
        latestInvoices: latestInvoices.map((invoice) => {
          const owner = ownersById.get(String(invoice.owner));
          return {
            invoiceNumber: invoice.invoiceNumber,
            clientName: invoice.client?.name || "",
            amount: invoice.total || 0,
            currency: invoice.currency || "USD",
            status: invoice.status,
            dueDate: invoice.dueDate || "",
            createdAt: invoice.createdAt,
            ownerName: owner?.name || "Unknown",
            ownerEmail: owner?.email || "",
          };
        }),
      },
    });
  } catch (error) {
    return sendServerError(res, error, "Admin overview");
  }
}

export async function getAdminUsers(req, res) {
  try {
    const { page, limit, skip } = getPagination(req.query);
    const search = String(req.query.search || "").trim().slice(0, 80);
    const filter = search
      ? {
          $or: [
            { name: { $regex: escapeRegex(search), $options: "i" } },
            { email: { $regex: escapeRegex(search), $options: "i" } },
          ],
        }
      : {};

    const [total, users] = await Promise.all([
      User.countDocuments(filter),
      User.find(filter)
        .select("name email createdAt subscriptionPlan subscriptionStatus")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
    ]);
    const ownerIds = users.map((user) => String(user._id));
    const invoiceCounts = ownerIds.length
      ? await Invoice.aggregate([
          { $match: { owner: { $in: ownerIds } } },
          { $group: { _id: "$owner", count: { $sum: 1 } } },
        ])
      : [];
    const countsByOwner = new Map(
      invoiceCounts.map(({ _id, count }) => [String(_id), count])
    );

    return res.status(200).json({
      success: true,
      data: {
        items: users.map((user) => ({
          id: String(user._id),
          name: user.name,
          email: user.email,
          createdAt: user.createdAt,
          subscriptionPlan: user.subscriptionPlan || "free",
          subscriptionStatus: user.subscriptionStatus || "inactive",
          invoiceCount: countsByOwner.get(String(user._id)) || 0,
        })),
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    return sendServerError(res, error, "Admin users");
  }
}

export async function getAdminInvoices(req, res) {
  try {
    const { page, limit, skip } = getPagination(req.query);
    const search = String(req.query.search || "").trim().slice(0, 80);
    const status = String(req.query.status || "").trim().toLowerCase();
    if (status && !INVOICE_STATUSES.has(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid invoice status filter.",
      });
    }

    const filter = {};
    if (status) filter.status = status;
    if (search) {
      const pattern = { $regex: escapeRegex(search), $options: "i" };
      filter.$or = [
        { invoiceNumber: pattern },
        { fromBusinessName: pattern },
        { "client.name": pattern },
      ];
    }

    const [total, invoices] = await Promise.all([
      Invoice.countDocuments(filter),
      Invoice.find(filter)
        .select("invoiceNumber owner client.name total currency status dueDate createdAt")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
    ]);
    const ownerIds = [
      ...new Set(
        invoices
          .map((invoice) => invoice.owner)
          .filter((owner) => /^[0-9a-fA-F]{24}$/.test(String(owner)))
          .map(String)
      ),
    ];
    const owners = ownerIds.length
      ? await User.find({ _id: { $in: ownerIds } })
          .select("name email")
          .lean()
      : [];
    const ownersById = new Map(owners.map((owner) => [String(owner._id), owner]));

    return res.status(200).json({
      success: true,
      data: {
        items: invoices.map((invoice) => {
          const owner = ownersById.get(String(invoice.owner));
          return {
            invoiceNumber: invoice.invoiceNumber,
            clientName: invoice.client?.name || "",
            amount: invoice.total || 0,
            currency: invoice.currency || "USD",
            status: invoice.status,
            dueDate: invoice.dueDate || "",
            createdAt: invoice.createdAt,
            ownerName: owner?.name || "Unknown",
            ownerEmail: owner?.email || "",
          };
        }),
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    return sendServerError(res, error, "Admin invoices");
  }
}
