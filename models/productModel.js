const mongoose = require('mongoose');
const slugify = require('slugify');

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'A product must have a name'],
      trim: true,
      unique: true
    },
    price: {
      type: Number,
      required: [true, 'A product must have a price'],
      min: [0, 'Price must be positive']
    },
    category: {
      type: String,
      required: [true, 'A product must have a category'],
      trim: true,
      enum: {
        values: [
          'Electronics',
          'Furniture',
          'Home & Living',
          'Sports',
          'Toys & Games',
          'Appliances',
          'Accessories'
        ],
        message: 'Invalid category.'
      }
    },
    ratingsAverage: {
      type: Number,
      min: [0, 'Rating must be at least 0.0'],
      max: [5, 'Rating must be at most 5.0']
    },
    description: {
      type: String,
      trim: true,
      maxLength: [50, 'Description must be less than or equal to 50 characters']
    },
    seller: {
      type: String,
      required: [true, 'A product must have a seller'],
      trim: true
    },
    location: {
      type: String,
      trim: true
    },
    image: {
      type: String,
      default: '📦'
    },
    postedDate: {
      type: Date,
      default: Date.now
    },
    productSlug: String,
    premiumProducts: {
      type: Boolean,
      default: false
    },
    priceDiscount: {
      type: Number,
      validate: {
        validator: function(val) {
          return val < this.price;
        },
        message: 'Discount price {{VALUE}} should be below regular price'
      }
    }
  },
  {
    collection: 'products',
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
  }
);

// Virtual property
productSchema.virtual('daysPosted').get(function() {
  const now = new Date();
  const posted = new Date(this.postedDate);
  const diffTime = Math.abs(now - posted);
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  return diffDays;
});

// Document middleware
productSchema.pre('save', function() {
  this.productSlug = slugify(this.name, { lower: true }).toUpperCase();
});

// productSchema.post('save', function(doc) {
//   console.log(doc);
// });

// Query middleware
productSchema.pre(/^find/, function() {
  this.find({ premiumProducts: { $ne: true } });
  this.start = Date.now();
});

// productSchema.post(/^find/, function(docs) {
//   console.log(`Query took ${Date.now() - this.start} milliseconds!`);
//   console.log(docs);
// });

// Aggregate middleware
productSchema.pre('aggregate', function() {
  this.pipeline().unshift({ $match: { premiumProducts: { $ne: true } } });
});

const Product = mongoose.model('Product', productSchema);

module.exports = Product;
