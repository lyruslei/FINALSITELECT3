const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Product = require('./models/productModel');

dotenv.config({ path: './config.env' });

const DB = process.env.DATABASE;
const autoIndex = process.env.NODE_ENV !== 'production';

mongoose.set('autoIndex', autoIndex);

mongoose
  .connect(DB, { autoIndex })
  .then(async () => {
    if (autoIndex) {
      await Product.init();
      console.log('✅ Connected to MongoDB (marketplace) and initialized indexes');
    } else {
      console.log('✅ Connected to MongoDB (marketplace) without auto index creation');
    }
  })
  .catch(err => {
    console.error('❌ MongoDB connection error:', err);
    process.exit(1);
  });
