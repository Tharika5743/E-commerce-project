E-Commerce Website Using MySQL

Project Description

This is a Full Stack E-Commerce Website developed using HTML, CSS, JavaScript, Node.js, Express.js and MySQL.

The website allows users to register, login, view products, add products to cart and place orders.

Technologies Used

- HTML5
- CSS3
- JavaScript
- Node.js
- Express.js
- MySQL
- JWT Authentication

Project Features

1. User Registration
2. User Login
3. Product Listing
4. Product Search
5. Add to Cart
6. Quantity Management
7. Order Placement
8. Order History
9. MySQL Database Integration

Project Folder Structure

E-Commerce-Website/
│
├── backend/
│   ├── config/
│   │   └── db.js
│   ├── middleware/
│   │   └── auth.js
│   ├── routes/
│   │   ├── auth.js
│   │   ├── products.js
│   │   └── orders.js
│   └── server.js
│
├── database/
│   └── ecommerce.sql
│
├── frontend/
│   ├── index.html
│   ├── style.css
│   └── app.js
│
├── package.json
├── .env.example
├── .gitignore
└── README.md

Installation Steps

Step 1: Clone Repository

git clone YOUR_GITHUB_REPOSITORY_LINK

Step 2: Install Dependencies

npm install

Step 3: Setup MySQL Database

Open MySQL Workbench and execute:

source database/ecommerce.sql;

Step 4: Configure Environment

Copy ".env.example" to ".env" and configure your MySQL username, password and JWT secret.

Step 5: Start Project

npm run dev

Step 6: Open Website

http://localhost:5000

Database Tables

- users
- products
- orders
- order_items

Project Purpose

This project is developed for educational purposes to demonstrate full-stack web development and database connectivity.

Author

Student Project – E-Commerce Website

Conclusion

This project demonstrates how an E-Commerce website can be developed using frontend technologies, Node.js, Express.js and MySQL.
