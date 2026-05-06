const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.join(__dirname, '..', 'config.env') });
const Product = require('../models/productModel');

const DB = process.env.DATABASE;

mongoose
  .connect(DB, { autoIndex: false })
  .then(async () => {
    const docs = await Product.find().limit(5).select('_id name').lean();
    console.log(JSON.stringify(docs, null, 2));
    await mongoose.disconnect();
  })
  .catch(err => {
    console.error(err);
    process.exit(1);
  });
