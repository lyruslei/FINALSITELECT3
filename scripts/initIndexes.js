const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.join(__dirname, '..', 'config.env') });
const Product = require('../models/productModel');

(async () => {
  try {
    await mongoose.connect(process.env.DATABASE, { autoIndex: true });
    await Product.init();
    console.log('Indexes initialized successfully');
  } catch (err) {
    console.error('Index initialization error:', err);
    process.exit(1);
  } finally {
    await mongoose.disconnect();
  }
})();
