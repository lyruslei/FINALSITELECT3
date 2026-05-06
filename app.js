const express = require('express');
const morgan = require('morgan');
const helmet = require('helmet');
const mongoSanitize = require('express-mongo-sanitize');
const xss = require('xss-clean');
const hpp = require('hpp');
const cookieParser = require('cookie-parser');

const productRouter = require('./routes/productRoutes');
const userRouter = require('./routes/userRoutes');
const AppError = require('./utils/appError');
const globalErrorHandler = require('./controllers/errorController');

const app = express();

// 1) GLOBAL MIDDLEWARES

// Set security HTTP headers
app.use(helmet());

if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
}

// Body parser middleware, reading data from body into req.body
app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ limit: '10kb', extended: true }));
app.use(cookieParser());

// Data sanitization against NoSQL query injection
app.use(mongoSanitize());

// Data sanitization against XSS
app.use(xss());

// Prevent HTTP parameter pollution
app.use(hpp());

// Serve static files
app.use(express.static('public'));

// Custom middleware - logs request time
app.use((req, res, next) => {
  req.requestTime = new Date().toISOString();
  console.log(`Request received at: ${req.requestTime}`);
  next();
});

// Test middleware for uncaught exception demonstration
app.use('/api/v1/products/test-uncaught', (req, res, next) => {
  console.log(notDefinedVariable);
  next();
});

// 2) ROUTES

// Welcome page
app.get('/', (req, res) => {
  res.sendFile(__dirname + '/public/index.html');
});

app.use('/api/v1/users', userRouter);
app.use('/api/v1/products', productRouter);

// 3) Catch all undefined routes
app.all('*', (req, res, next) => {
  next(new AppError(`Can't find ${req.originalUrl} on this server`, 404));
});

// 4) Global error handling middleware
app.use(globalErrorHandler);

module.exports = app;