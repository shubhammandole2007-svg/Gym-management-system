const Payment = require("../models/Payment.model");
const User = require("../models/user.model");

// ======================================
// CREATE PAYMENT (ADMIN)
// ======================================
exports.createPayment = async (req, res,next) => {
  try {
    const {
      userId,
      bookingId,
      membershipId,
      paymentType,
      amount,
      paymentMethod,
      transactionId,
      notes,
    } = req.body;

    if (!userId || !paymentType || amount === undefined || !paymentMethod) {
      return res.status(400).json({
        success: false,
        message: "Please provide all required payment details",
      });
    }

    if (!Number.isFinite(Number(amount)) || Number(amount) < 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid payment amount",
      });
    }

    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "Member not found",
      });
    }

    const payment = await Payment.create({
      userId,
      bookingId: bookingId || null,
      membershipId: membershipId || null,
      paymentType,
      amount: Number(amount),
      paymentMethod,
      transactionId: transactionId || "",
      notes: notes || "",
      status: "Pending",
    });

    res.status(201).json({
      success: true,
      message: "Payment record created successfully",
      payment,
    });
  } catch (error) {
    next(error);
  }
};

// ======================================
// GET ALL PAYMENTS (ADMIN)
// ======================================
exports.getAllPayments = async (req, res,next) => {
  try {
    const { search, status, paymentType, startDate, endDate } = req.query;

    const filter = {};

    if (status && status !== "All") {
      filter.status = status;
    }

    if (paymentType && paymentType !== "All") {
      filter.paymentType = paymentType;
    }

    if (startDate || endDate) {
      filter.createdAt = {};

      if (startDate) {
        filter.createdAt.$gte = new Date(startDate);
      }

      if (endDate) {
        const end = new Date(endDate);
        end.setHours(23, 59, 59, 999);
        filter.createdAt.$lte = end;
      }
    }

    let query = Payment.find(filter)
      .populate("userId", "fullName email phone")
      .populate("bookingId", "bookingId title")
      .populate("membershipId")
      .sort({ createdAt: -1 });

    let payments = await query;

    if (search) {
      const searchText = search.toLowerCase();

      payments = payments.filter((payment) => {
        const memberName = payment.userId?.fullName || "";
        const email = payment.userId?.email || "";
        const paymentId = payment.paymentId || "";
        const transactionId = payment.transactionId || "";

        return (
          memberName.toLowerCase().includes(searchText) ||
          email.toLowerCase().includes(searchText) ||
          paymentId.toLowerCase().includes(searchText) ||
          transactionId.toLowerCase().includes(searchText)
        );
      });
    }

    res.status(200).json({
      success: true,
      count: payments.length,
      payments,
    });
  } catch (error) {
    next(error);
  }
};

// ======================================
// GET LOGGED-IN USER PAYMENTS
// ======================================
exports.getMyPayments = async (req, res,next) => {
  try {
    const payments = await Payment.find({
      userId: req.user.id,
    })
      .populate("bookingId", "bookingId title bookingDate")
      .populate("membershipId")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: payments.length,
      payments,
    });
  } catch (error) {
    next(error);
  }
};

// ======================================
// GET SINGLE PAYMENT (ADMIN)
// ======================================
exports.getPaymentById = async (req, res,next) => {
  try {
    const payment = await Payment.findById(req.params.id)
      .populate("userId", "fullName email phone")
      .populate("bookingId")
      .populate("membershipId");

    if (!payment) {
      return res.status(404).json({
        success: false,
        message: "Payment not found",
      });
    }

    res.status(200).json({
      success: true,
      payment,
    });
  } catch (error) {
    next(error);
  }
};

// ======================================
// UPDATE PAYMENT STATUS (ADMIN)
// ======================================
exports.updatePaymentStatus = async (req, res,next) => {
  try {
    const { status, transactionId, notes } = req.body;

    const allowedStatuses = ["Pending", "Paid", "Failed", "Refunded"];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid payment status",
      });
    }

    const payment = await Payment.findById(req.params.id);

    if (!payment) {
      return res.status(404).json({
        success: false,
        message: "Payment not found",
      });
    }

    // Do not silently change a refunded payment back to paid.
    if (payment.status === "Refunded" && status !== "Refunded") {
      return res.status(400).json({
        success: false,
        message: "A refunded payment cannot be changed",
      });
    }

    payment.status = status;

    if (transactionId !== undefined) {
      payment.transactionId = transactionId;
    }

    if (notes !== undefined) {
      payment.notes = notes;
    }

    if (status === "Paid" && !payment.paymentDate) {
      payment.paymentDate = new Date();
    }

    await payment.save();

    res.status(200).json({
      success: true,
      message: "Payment status updated successfully",
      payment,
    });
  } catch (error) {
    next(error);
  }
};

// ======================================
// GET PAYMENT STATISTICS (ADMIN)
// ======================================
exports.getPaymentStats = async (req, res,next) => {
  try {
    const stats = await Payment.aggregate([
      {
        $group: {
          _id: null,

          totalPayments: { $sum: 1 },

          totalRevenue: {
            $sum: {
              $cond: [{ $eq: ["$status", "Paid"] }, "$amount", 0],
            },
          },

          pendingAmount: {
            $sum: {
              $cond: [{ $eq: ["$status", "Pending"] }, "$amount", 0],
            },
          },

          paidCount: {
            $sum: {
              $cond: [{ $eq: ["$status", "Paid"] }, 1, 0],
            },
          },

          pendingCount: {
            $sum: {
              $cond: [{ $eq: ["$status", "Pending"] }, 1, 0],
            },
          },

          failedCount: {
            $sum: {
              $cond: [{ $eq: ["$status", "Failed"] }, 1, 0],
            },
          },

          refundedCount: {
            $sum: {
              $cond: [{ $eq: ["$status", "Refunded"] }, 1, 0],
            },
          },
        },
      },
    ]);

    const result = stats[0] || {
      totalPayments: 0,
      totalRevenue: 0,
      pendingAmount: 0,
      paidCount: 0,
      pendingCount: 0,
      failedCount: 0,
      refundedCount: 0,
    };

    delete result._id;

    res.status(200).json({
      success: true,
      stats: result,
    });
  } catch (error) {
    next(error);
  }
};
