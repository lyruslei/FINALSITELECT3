const dotenv = require('dotenv');

// Handle uncaught exceptions
process.on('uncaughtException', err => {
  console.error('UNCAUGHT EXCEPTION! Shutting down...');
  console.error(err.name, err.message);
  process.exit(1);
});

// Load environment variables
dotenv.config({ path: './config.env' });

// Connect to MongoDB (marketplace)
require('./db');

const app = require('./app');

// console.log(app.get('env')); // Shows environment (development/production)

const port = process.env.PORT || 3000;

const server = app.listen(port, () => {
  console.log(`App running in ${process.env.NODE_ENV} mode on port ${port}...`);
  console.log(`Server URL: http://127.0.0.1:${port}`);
  console.log(`API URL: http://127.0.0.1:${port}/api/v1/products`);
});

process.on('unhandledRejection', err => {
  console.error('UNHANDLED REJECTION! Shutting down...');
  console.error(err.name, err.message);
  server.close(() => process.exit(1));
});