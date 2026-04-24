const mongoose = require('mongoose');

const listingSchema = new mongoose.Schema(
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
      maxlength: [2000, 'Description cannot exceed 2000 characters'],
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
    condition: {
      type: String,
      required: [true, 'Condition is required'],
      enum: ['New', 'Used - Like New', 'Used - Good', 'Used - Fair'],
    },
    listingType: {
      type: String,
      required: [true, 'Listing type is required'],
      enum: ['sell', 'rent', 'both'],
    },
    price: {
      type: Number,
      required: function () {
        return this.listingType === 'sell' || this.listingType === 'both';
      },
      min: [0, 'Price cannot be negative'],
    },
    rentPrice: {
      type: Number,
      required: function () {
        return this.listingType === 'rent' || this.listingType === 'both';
      },
      min: [0, 'Rent price cannot be negative'],
    },
    rentPeriod: {
      type: String,
      enum: ['per day', 'per week', 'per month'],
      default: 'per day',
    },
    isNegotiable: {
      type: Boolean,
      default: false,
    },
    images: [
      {
        url: String,
        publicId: String,
      },
    ],
    tags: [String],
    seller: {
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
      enum: ['active', 'sold', 'rented', 'pending', 'removed'],
      default: 'active',
    },
    views: {
      type: Number,
      default: 0,
    },
    isFeatured: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Text index for full-text search
listingSchema.index({ title: 'text', description: 'text', tags: 'text' });
listingSchema.index({ category: 1, status: 1 });
listingSchema.index({ seller: 1 });
listingSchema.index({ college: 1 });
listingSchema.index({ listingType: 1 });
listingSchema.index({ price: 1 });
listingSchema.index({ createdAt: -1 });

module.exports = mongoose.model('Listing', listingSchema);
