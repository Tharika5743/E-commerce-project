# MiniShop - E-Commerce Web Application

**Live Demo:** https://e-commerce-project-production-c42f1cd5.up.railway.app

**Admin Panel:** https://e-commerce-project-production-c42f1cd5.up.railway.app/admin.html (admin login required)

## Features

- Product catalog with search
- Add to cart and checkout (demo order, no real payment)
- User registration and login (JWT, hashed passwords)
- Role-based access (Admin / User)
- Admin can add and delete products
- Admin can update order status
- Users can track their orders in My Orders

## Tech Stack

- Frontend: HTML, CSS, JavaScript
- Backend: Node.js, Express.js
- Database: MySQL
- Hosting: Railway

## API Endpoints

| Method | Endpoint | Access |
|---|---|---|
| POST | /api/auth/register | Public |
| POST | /api/auth/login | Public |
| GET | /api/products | Public |
| POST | /api/products | Admin |
| DELETE | /api/products/:id | Admin |
| POST | /api/orders | User |
| GET | /api/orders/my | User |
| GET | /api/orders/all | Admin |
| PUT | /api/orders/:id/status | Admin |

## Run Locally

1. Install Node.js and MySQL.
2. Create a database named `ecommerce_db`.
3. Create a `.env` file with `DB_HOST`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`, `JWT_SECRET` and `ADMIN_EMAIL`.
4. Run `npm install` and then `npm start`.
5. Open http://localhost:5000

Tables and sample products are created automatically when the server starts.

## Author

Tharika
