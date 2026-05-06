# Express Marketplace API

A full-featured REST API for a local marketplace built with Node.js, Express, and MongoDB. Users can buy and sell products with secure authentication, product management, and email notifications.

## 🚀 Features

- **User Authentication & Authorization**
  - JWT-based authentication with HTTP-only cookies
  - Password hashing with bcrypt
  - Role-based access control (User/Admin)
  - Password reset functionality via email

- **Product Management**
  - CRUD operations for products
  - Advanced filtering and searching
  - Product categorization
  - Image support (emoji-based for demo)

- **Security Features**
  - Helmet for security headers
  - Data sanitization against NoSQL injection
  - XSS protection
  - HTTP parameter pollution prevention
  - Rate limiting and CORS

- **Database Integration**
  - MongoDB with Mongoose ODM
  - Database indexing for performance
  - Environment-based configuration

## 🛠 Tech Stack

- **Backend**: Node.js, Express.js
- **Database**: MongoDB with Mongoose
- **Authentication**: JWT (JSON Web Tokens)
- **Security**: Helmet, bcrypt, express-mongo-sanitize, xss-clean, hpp
- **Email**: Nodemailer with Mailtrap
- **Development**: Nodemon for hot reloading

## 📋 Prerequisites

- Node.js (v14 or higher)
- MongoDB Atlas account (or local MongoDB)
- Git

## 🔧 Installation & Setup

1. **Clone the repository**
   ```bash
   git clone https://github.com/lyruslei/ITELECT3FINALS.git
   cd express-marketplace
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Environment Configuration**
   - Copy `config.env` and update the values:
   ```env
   NODE_ENV=development
   PORT=3001
   DATABASE=mongodb+srv://username:password@cluster.mongodb.net/marketplace
   DATABASE_PASSWORD=your_database_password
   JWT_SECRET=your_super_secret_jwt_key
   JWT_EXPIRES_IN=90d
   JWT_COOKIE_EXPIRES_IN=90
   EMAIL_HOST=sandbox.smtp.mailtrap.io
   EMAIL_PORT=465
   EMAIL_USERNAME=your_mailtrap_username
   EMAIL_PASSWORD=your_mailtrap_password
   ```

4. **Start the server**
   ```bash
   # Development mode (with nodemon)
   npm run dev

   # Production mode
   npm start
   ```

5. **Access the API**
   - Server: `http://127.0.0.1:3001`
   - API Base: `http://127.0.0.1:3001/api/v1`

## 📚 API Endpoints

### Authentication
- `POST /api/v1/users/signup` - User registration
- `POST /api/v1/users/login` - User login
- `POST /api/v1/users/forgotPassword` - Request password reset
- `PATCH /api/v1/users/resetPassword/:token` - Reset password
- `PATCH /api/v1/users/updateMyPassword` - Update password (authenticated)
- `GET /api/v1/users/me` - Get current user profile
- `PATCH /api/v1/users/updateMe` - Update user profile
- `DELETE /api/v1/users/deleteMe` - Delete account

### Products (Protected Routes)
- `GET /api/v1/products` - Get all products (with filtering)
- `GET /api/v1/products/top-3-cheap` - Get top 3 cheapest products
- `GET /api/v1/products/product-category` - Get product categories
- `POST /api/v1/products` - Create new product
- `GET /api/v1/products/:id` - Get single product
- `PATCH /api/v1/products/:id` - Update product
- `DELETE /api/v1/products/:id` - Delete product (admin only)

### Admin Routes
- `GET /api/v1/users` - Get all users (admin only)
- `GET /api/v1/users/:id` - Get single user (admin only)

## 🔍 API Usage Examples

### Search & Filter Products
```
# Get products by category
GET /api/v1/products?category=fruits

# Get products within price range
GET /api/v1/products?price[gte]=5&price[lte]=20

# Get products by seller
GET /api/v1/products?seller=john

# Combined filters with sorting
GET /api/v1/products?category=vegetables&price[lte]=10&sort=price
```

### Authentication Example
```javascript
// Signup
const response = await fetch('http://127.0.0.1:3001/api/v1/users/signup', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    name: 'John Doe',
    email: 'john@example.com',
    password: 'password123',
    passwordConfirm: 'password123'
  })
});

// The JWT token will be automatically stored in HTTP-only cookie
// Include credentials in subsequent requests
const products = await fetch('http://127.0.0.1:3001/api/v1/products', {
  credentials: 'include'
});
```

## 🧪 Testing

See [TESTING_GUIDE.md](TESTING_GUIDE.md) for detailed API testing instructions with sample requests and expected responses.

## 📁 Project Structure

```
express-marketplace/
├── controllers/          # Route controllers
│   ├── authController.js
│   ├── productController.js
│   ├── userController.js
│   └── errorController.js
├── models/              # MongoDB models
│   ├── productModel.js
│   └── userModel.js
├── routes/              # API routes
│   ├── productRoutes.js
│   └── userRoutes.js
├── utils/               # Utility functions
│   ├── appError.js
│   ├── catchAsync.js
│   └── email.js
├── scripts/             # Database scripts
├── public/              # Static files
├── dev-data/            # Development data
├── config.env           # Environment variables (gitignored)
├── server.js            # Server entry point
├── app.js               # Express app configuration
└── package.json         # Dependencies and scripts
```

## 🚀 Deployment

### Environment Variables for Production
Make sure to set these environment variables in your hosting platform:

- `NODE_ENV=production`
- `PORT` (provided by hosting platform)
- `DATABASE` (production MongoDB URI)
- `DATABASE_PASSWORD`
- `JWT_SECRET` (strong, random secret)
- `JWT_EXPIRES_IN=90d`
- `JWT_COOKIE_EXPIRES_IN=90`
- `EMAIL_HOST`, `EMAIL_PORT`, `EMAIL_USERNAME`, `EMAIL_PASSWORD`

### Recommended Hosting Platforms
- **Heroku** (easy deployment with git push)
- **Railway** (modern alternative to Heroku)
- **Vercel** (for serverless deployment)
- **DigitalOcean App Platform**
- **AWS EC2** (with PM2 for process management)

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the ISC License.

## 👨‍💻 Author

**Lyrus Lei**
- GitHub: [@lyruslei](https://github.com/lyruslei)
- Email: lyrusbusiness@gmail.com

---

⭐ If you found this project helpful, please give it a star on GitHub!