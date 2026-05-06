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
      { $match: { count: { $gt: 1 } } }
    ]);
    if (!duplicates.length) {
      console.log('No duplicate product names found.');
      await mongoose.disconnect();
      return;
    }
    console.log(`Found ${duplicates.length} duplicate product name(s).`);
    for (const dup of duplicates) {
      console.log(`Removing duplicates for name: ${dup._id}`);
      const idsToRemove = dup.ids.slice(1);
      console.log(`Keeping ${dup.ids[0]}, removing ${idsToRemove.length} docs.`);
      await Product.deleteMany({ _id: { $in: idsToRemove } });
    }
    console.log('Duplicate cleanup complete.');
    await mongoose.disconnect();
  })
  .catch(err => {
    console.error('Error while removing duplicates:', err);
    process.exit(1);
  });
