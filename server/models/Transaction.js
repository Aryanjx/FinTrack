import mongoose from 'mongoose';

export const TRANSACTION_CATEGORIES = {
  income: ['Salary', 'Freelance', 'Investment', 'Gift', 'Refund', 'Other Income'],
  expense: [
    'Housing', 'Food & Dining', 'Transportation', 'Healthcare',
    'Entertainment', 'Shopping', 'Utilities', 'Education',
    'Travel', 'Personal Care', 'Insurance', 'Savings', 'Other Expense',
  ],
};

const transactionSchema = new mongoose.Schema(
  {
    user_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User ID is required'],
      index: true,
    },
    amount: {
      type: Number,
      required: [true, 'Amount is required'],
      min: [0.01, 'Amount must be greater than 0'],
      set: (val) => Math.round(val * 100) / 100, // Store as 2 decimal places
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true,
      maxlength: [200, 'Description cannot exceed 200 characters'],
    },
    type: {
      type: String,
      required: [true, 'Transaction type is required'],
      enum: {
        values: ['income', 'expense'],
        message: 'Type must be either income or expense',
      },
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      trim: true,
    },
    date: {
      type: Date,
      required: [true, 'Date is required'],
      default: Date.now,
    },
    isRecurring: {
      type: Boolean,
      default: false,
    },
    recurringFrequency: {
      type: String,
      enum: ['daily', 'weekly', 'monthly', 'yearly', null],
      default: null,
    },
    notes: {
      type: String,
      trim: true,
      maxlength: [500, 'Notes cannot exceed 500 characters'],
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Compound index for efficient user-based date queries
transactionSchema.index({ user_id: 1, date: -1 });
transactionSchema.index({ user_id: 1, type: 1, date: -1 });

// Validate category matches the transaction type
transactionSchema.pre('save', function (next) {
  const validCategories =
    TRANSACTION_CATEGORIES[this.type] || [];

  if (!validCategories.includes(this.category)) {
    return next(
      new Error(`Invalid category "${this.category}" for type "${this.type}"`)
    );
  }

  // Clear recurring frequency if not recurring
  if (!this.isRecurring) {
    this.recurringFrequency = null;
  }

  next();
});

const Transaction = mongoose.model('Transaction', transactionSchema);

export default Transaction;
