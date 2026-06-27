import express from 'express';
import Transaction, { TRANSACTION_CATEGORIES } from '../models/Transaction.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

// All transaction routes require authentication
router.use(protect);

// ─── GET /api/transactions ────────────────────────────────────────────────────
// Fetch all transactions for the authenticated user with optional filters
router.get('/', async (req, res, next) => {
  try {
    const {
      type,
      category,
      startDate,
      endDate,
      page = 1,
      limit = 50,
      sortBy = 'date',
      sortOrder = 'desc',
    } = req.query;

    const filter = { user_id: req.user._id };

    if (type) filter.type = type;
    if (category) filter.category = category;
    if (startDate || endDate) {
      filter.date = {};
      if (startDate) filter.date.$gte = new Date(startDate);
      if (endDate) filter.date.$lte = new Date(endDate);
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const sortDir = sortOrder === 'asc' ? 1 : -1;

    const [transactions, total] = await Promise.all([
      Transaction.find(filter)
        .sort({ [sortBy]: sortDir })
        .skip(skip)
        .limit(parseInt(limit))
        .lean(),
      Transaction.countDocuments(filter),
    ]);

    res.status(200).json({
      success: true,
      count: transactions.length,
      total,
      page: parseInt(page),
      totalPages: Math.ceil(total / parseInt(limit)),
      data: transactions,
    });
  } catch (error) {
    next(error);
  }
});

// ─── POST /api/transactions ───────────────────────────────────────────────────
router.post('/', async (req, res, next) => {
  try {
    const { amount, description, type, category, date, isRecurring, recurringFrequency, notes } =
      req.body;

    const transaction = await Transaction.create({
      user_id: req.user._id,
      amount,
      description,
      type,
      category,
      date: date || new Date(),
      isRecurring: isRecurring || false,
      recurringFrequency: isRecurring ? recurringFrequency : null,
      notes,
    });

    res.status(201).json({
      success: true,
      message: 'Transaction created successfully.',
      data: transaction,
    });
  } catch (error) {
    next(error);
  }
});

// ─── GET /api/transactions/:id ────────────────────────────────────────────────
router.get('/:id', async (req, res, next) => {
  try {
    const transaction = await Transaction.findOne({
      _id: req.params.id,
      user_id: req.user._id, // Ensure ownership
    });

    if (!transaction) {
      return res.status(404).json({ success: false, message: 'Transaction not found.' });
    }

    res.status(200).json({ success: true, data: transaction });
  } catch (error) {
    next(error);
  }
});

// ─── PUT /api/transactions/:id ────────────────────────────────────────────────
router.put('/:id', async (req, res, next) => {
  try {
    const { amount, description, type, category, date, isRecurring, recurringFrequency, notes } =
      req.body;

    const transaction = await Transaction.findOneAndUpdate(
      { _id: req.params.id, user_id: req.user._id },
      { amount, description, type, category, date, isRecurring, recurringFrequency, notes },
      { new: true, runValidators: true }
    );

    if (!transaction) {
      return res.status(404).json({ success: false, message: 'Transaction not found.' });
    }

    res.status(200).json({
      success: true,
      message: 'Transaction updated successfully.',
      data: transaction,
    });
  } catch (error) {
    next(error);
  }
});

// ─── DELETE /api/transactions/:id ─────────────────────────────────────────────
router.delete('/:id', async (req, res, next) => {
  try {
    const transaction = await Transaction.findOneAndDelete({
      _id: req.params.id,
      user_id: req.user._id,
    });

    if (!transaction) {
      return res.status(404).json({ success: false, message: 'Transaction not found.' });
    }

    res.status(200).json({ success: true, message: 'Transaction deleted successfully.' });
  } catch (error) {
    next(error);
  }
});

// ─── GET /api/transactions/analytics/monthly ─────────────────────────────────
// Aggregates monthly expense breakdown by category for charts
router.get('/analytics/monthly', async (req, res, next) => {
  try {
    const { year, month } = req.query;

    const now = new Date();
    const targetYear = parseInt(year) || now.getFullYear();
    const targetMonth = parseInt(month) || now.getMonth() + 1;

    const startDate = new Date(targetYear, targetMonth - 1, 1);
    const endDate = new Date(targetYear, targetMonth, 0, 23, 59, 59, 999);

    // Aggregate expenses by category for the month
    const expenseByCategory = await Transaction.aggregate([
      {
        $match: {
          user_id: req.user._id,
          type: 'expense',
          date: { $gte: startDate, $lte: endDate },
        },
      },
      {
        $group: {
          _id: '$category',
          total: { $sum: '$amount' },
          count: { $sum: 1 },
        },
      },
      {
        $project: {
          category: '$_id',
          total: { $round: ['$total', 2] },
          count: 1,
          _id: 0,
        },
      },
      { $sort: { total: -1 } },
    ]);

    // Aggregate totals (income vs expense)
    const totals = await Transaction.aggregate([
      {
        $match: {
          user_id: req.user._id,
          date: { $gte: startDate, $lte: endDate },
        },
      },
      {
        $group: {
          _id: '$type',
          total: { $sum: '$amount' },
          count: { $sum: 1 },
        },
      },
    ]);

    const summary = { income: 0, expense: 0, incomeCount: 0, expenseCount: 0 };
    totals.forEach(({ _id, total, count }) => {
      summary[_id] = Math.round(total * 100) / 100;
      summary[`${_id}Count`] = count;
    });

    // Daily spending trend for the month
    const dailyTrend = await Transaction.aggregate([
      {
        $match: {
          user_id: req.user._id,
          date: { $gte: startDate, $lte: endDate },
        },
      },
      {
        $group: {
          _id: {
            day: { $dayOfMonth: '$date' },
            type: '$type',
          },
          total: { $sum: '$amount' },
        },
      },
      { $sort: { '_id.day': 1 } },
    ]);

    res.status(200).json({
      success: true,
      data: {
        period: { year: targetYear, month: targetMonth, startDate, endDate },
        summary,
        expenseByCategory,
        dailyTrend,
        balance: Math.round((summary.income - summary.expense) * 100) / 100,
      },
    });
  } catch (error) {
    next(error);
  }
});

// ─── GET /api/transactions/analytics/categories ───────────────────────────────
router.get('/analytics/categories', async (req, res) => {
  res.status(200).json({
    success: true,
    data: TRANSACTION_CATEGORIES,
  });
});

export default router;
