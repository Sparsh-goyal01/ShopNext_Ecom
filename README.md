# ShopNext

ShopNext is a full-stack e-commerce application with a React storefront and an
Express/MongoDB API.

## Features

- Browse featured and paginated product listings, with individual product pages
- Shopping cart and checkout
- User registration with email OTP verification and login
- User profile and order management
- Admin dashboard for managing products, orders, and users
- Cloudinary product image uploads
- Razorpay payment integration

## Tech stack

- Frontend: React, Vite, React Router, Redux Toolkit, Tailwind CSS
- Backend: Node.js, Express, MongoDB/Mongoose
- Email: Nodemailer
- Images: Cloudinary
- Payments: Razorpay

## Requirements

- Node.js and npm
- MongoDB connection string
- SMTP credentials to send verification emails
- Cloudinary credentials for product image uploads
- Razorpay API credentials to process online payments

## Setup

Install dependencies from the project root:

```sh
npm install
npm install --prefix Backend
npm install --prefix Frontend
```

Create `Backend/.env` from `Backend/.env.example`, then fill in the values for
the services you use. In PowerShell:

```powershell
Copy-Item Backend/.env.example Backend/.env
```

The backend reads its environment file from the `Backend` directory when
started by the project scripts.

| Variable | Purpose |
| --- | --- |
| `PORT` | Backend port; defaults to `5000` |
| `DB_URI` | MongoDB connection string |
| `JWT_SECRET` | Secret used for session tokens and OTP hashing |
| `JWT_EXPIRE` | Session token lifetime, such as `7d` |
| `COOKIE_EXPIRE` | Session cookie lifetime in days |
| `SMTP_SERVICE` | Nodemailer SMTP service |
| `SMTP_MAIL` | SMTP account and sender address |
| `SMTP_PASSWORD` | SMTP account password or app password |
| `CLOUDINARY_CLOUD_NAME` | Cloudinary cloud name |
| `CLOUDINARY_API_KEY` | Cloudinary API key |
| `CLOUDINARY_API_SECRET` | Cloudinary API secret |
| `RAZORPAY_API_KEY` | Razorpay key ID (also accepts `RAZORPAY_KEY_ID`) |
| `RAZORPAY_API_SECRET` | Razorpay key secret (also accepts `RAZORPAY_KEY_SECRET`) |

Keep credentials in `Backend/.env`; never commit them. The `.env.example` file
contains variable names only and is safe to keep in version control.

## Run locally

Run the backend and frontend together from the project root:

```sh
npm run dev
```

The backend defaults to `http://localhost:5000`. Vite serves the frontend on its
default development port and proxies `/api` requests to the backend.

You can also start the services separately:

```sh
npm run dev:server
npm run dev:client
```

## Other commands

| Command | Description |
| --- | --- |
| `npm run build` | Install frontend dependencies and create a production frontend build |
| `npm run seed` | Run the backend database seed script |
| `npm --prefix Frontend run lint` | Lint the frontend |

The API is mounted at `/api/v1`.
