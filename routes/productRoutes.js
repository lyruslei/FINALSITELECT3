const express = require('express');
const productController = require('../controllers/productController');
const authController = require('../controllers/authController');

const router = express.Router();

// Param middleware - runs when :id is present in URL
router.param('id', productController.checkID);

// Protect all product routes
router.use(authController.protect);

// Aliasing route for top 3 cheapest products
router
    .route('/top-3-cheap')
    .get(productController.aliasTopCheap, productController.getAllProducts);

// Product category stats
router.route('/product-category').get(productController.getProductCategory);

// Using app.route() style
router
    .route('/')
    .get(productController.getAllProducts)
    .post(productController.checkBody, productController.createProduct);

router
    .route('/:id')
    .get(productController.getProduct)
    .patch(productController.updateProduct)
    .delete(authController.restrictTo('admin'), productController.deleteProduct);

module.exports = router;