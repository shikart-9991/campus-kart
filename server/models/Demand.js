const mongoose = require('mongoose');

const demandSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      maxlength: [150, 'Title cannot exceed 150 characters'],
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      maxlength: [1000, 'Description cannot exceed 1000 characters'],
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      enum: [
        'Books & Notes',
        'Electronics',
        'Furniture',
        'Gaming',
        'Vehicles',
        'Clothing',
        'Lab Tools',
        'Sports',
        'Stationery',
        'Other',
      ],
    },
    demandType: {
      type: String,
      enum: ['buy', 'rent', 'either'],
      default: 'either',
    },
    budgetMin: {
      type: Number,
      min: 0,
    },
    budgetMax: {
      type: Number,
      min: 0,
    },
    postedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    college: {
      type: String,
      required: true,
    },
    status: {
      type: String,
      enum: ['open', 'fulfilled', 'closed'],
      default: 'open',
    },
    responses: [
      {
        user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        listing: { type: mongoose.Schema.Types.ObjectId, ref: 'Listing' },
        message: String,
        createdAt: { type: Date, default: Date.now },
      },
    ],
  },
  { timestamps: true }
);

demandSchema.index({ status: 1, category: 1 });
demandSchema.index({ postedBy: 1 });
demandSchema.index({ createdAt: -1 });

module.exports = mongoose.model('Demand', demandSchema);
