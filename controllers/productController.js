const mongoose = require('mongoose');
const Product = require('../models/productModel');
const catchAsync = require('../utils/catchAsync');
const AppError = require('../utils/appError');

// Middleware: Check if ID exists (and is a valid MongoDB ObjectId)
exports.checkID = async (req, res, next, val) => {
  console.log(`Product ID is: ${val}`);

  if (!mongoose.Types.ObjectId.isValid(val)) {
    return next(new AppError('Invalid product ID', 400));
  }

  const product = await Product.findById(val);

  if (!product) {
    return next(new AppError('Product not found with that ID', 404));
  }

  req.product = product;
  next();
};

// Middleware: Check request body for POST
exports.checkBody = (req, res, next) => {
  const { name, price, category, seller } = req.body;

  if (!name || !price || !category || !seller) {
    return next(
      new AppError(
        'Missing required fields. Please provide: name, price, category, seller',
        400
      )
    );
  }

  next();
};

// Alias top 3 cheapest products
exports.aliasTopCheap = (req, res, next) => {
  req.query.limit = '3';
  req.query.sort = 'price';
  req.query.fields = 'name,price,category,seller,location,image';
  next();
};

// Get all products
exports.getAllProducts = catchAsync(async (req, res, next) => {
  // 1) Filter
  const queryObj = { ...req.query };
  const excludedFields = ['page', 'sort', 'limit', 'fields'];
  excludedFields.forEach(field => delete queryObj[field]);

  // 2) Advanced filtering (gte, gt, lte, lt)
  let queryStr = JSON.stringify(queryObj);
  queryStr = queryStr.replace(/\b(gte|gt|lte|lt)\b/g, match => `$${match}`);

  let query = Product.find(JSON.parse(queryStr));

  // 3) Sorting
  if (req.query.sort) {
    const sortBy = req.query.sort.split(',').join(' ');
    query = query.sort(sortBy);
  } else {
    query = query.sort('price');
  }

  // 4) Field limiting
  if (req.query.fields) {
    const fields = req.query.fields.split(',').join(' ');
    query = query.select(fields);
  } else {
    query = query.select('-__v');
  }

  // 5) Pagination
  const page = parseInt(req.query.page, 10) || 1;
  const limit = parseInt(req.query.limit, 10) || 100;
  const skip = (page - 1) * limit;

  query = query.skip(skip).limit(limit);

  if (req.query.page) {
    const totalDocs = await Product.countDocuments();
    if (skip >= totalDocs) {
      return next(new AppError('Page does not exist', 404));
    }
  }

  const products = await query;

  res.status(200).json({
    status: 'success',
    results: products.length,
    data: {
      products
    }
  });
});

// Get single product
exports.getProduct = (req, res) => {
  res.status(200).json({
    status: 'success',
    data: {
      product: req.product
    }
  });
};

// Create new product
exports.createProduct = catchAsync(async (req, res, next) => {
  const newProduct = await Product.create({
    ...req.body,
    image: req.body.image || '📦'
  });

  res.status(201).json({
    status: 'success',
    data: {
      product: newProduct
    }
  });
});

// Update product
exports.updateProduct = catchAsync(async (req, res, next) => {
  const updatedProduct = await Product.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true
  });

  if (!updatedProduct) {
    return next(new AppError('Product not found', 404));
  }

  res.status(200).json({
    status: 'success',
    data: {
      product: updatedProduct
    }
  });
});

// Delete product
exports.deleteProduct = catchAsync(async (req, res, next) => {
  const deletedProduct = await Product.findByIdAndDelete(req.params.id);

  if (!deletedProduct) {
    return next(new AppError('Product not found', 404));
  }

  res.status(204).json({
    status: 'success',
    data: null
  });
});

// Get product category stats
exports.getProductCategory = catchAsync(async (req, res, next) => {
  const stats = await Product.aggregate([
    {
      $match: { price: { $lt: 1000 } }
    },
    {
      $group: {
        _id: '$category',
        numProducts: { $sum: 1 },
        avgPrice: { $avg: '$price' },
        minPrice: { $min: '$price' },
        maxPrice: { $max: '$price' }
      }
    },
    {
      $sort: { avgPrice: 1 }
    }
  ]);

  res.status(200).json({
    status: 'success',
    data: {
      stats
    }
  });
});
