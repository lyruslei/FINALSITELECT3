const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.join(__dirname, '..', 'config.env') });
const Product = require('../models/productModel');

const DB = process.env.DATABASE;

mongoose
  .connect(DB, { autoIndex: false })
  .then(async () => {
    const duplicates = await Product.aggregate([
      { $group: { _id: '$name', count: { $sum: 1 }, ids: { $push: '$_id' } } },
      { $match: { count: { $gt: 1 } } },
      { $project: { name: '$_id', count: 1, ids: 1, _id: 0 } }
    ]);
    console.log(JSON.stringify(duplicates, null, 2));
    await mongoose.disconnect();
  })
  .catch(err => {
    console.error(err);
    process.exit(1);
  });
