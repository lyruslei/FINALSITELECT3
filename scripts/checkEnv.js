require('dotenv').config({ path: './config.env' });
console.log('DATABASE:', process.env.DATABASE);
console.log('NODE_ENV:', process.env.NODE_ENV);
console.log('PORT:', process.env.PORT);
