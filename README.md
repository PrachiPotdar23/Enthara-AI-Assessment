# Inventory & Order Management System

A simplified inventory and order management system built with:
- FastAPI backend
- React frontend
- PostgreSQL database
- Docker and Docker Compose

## Features
- Manage products with unique SKUs
- Manage customers with unique emails
- Create orders with inventory validation
- Automatic stock reduction when orders are placed
- Orders are rejected if stock is insufficient
- Responsive React UI
- Containerized deployment

## Local setup

1. Copy `.env.example` to `.env`:
   ```powershell
   cp .env.example .env
   ```

2. Start services with Docker Compose:
   ```powershell
   docker compose up --build
   ```

3. Access the application:
   - Frontend: `http://localhost:3000`
   - Backend API: `http://localhost:8000`

## Project structure

- `backend/` - FastAPI backend
- `frontend/` - React frontend
- `docker-compose.yml` - service configuration for backend, frontend, and PostgreSQL

## API Endpoints

- `GET /products`
- `POST /products`
- `PUT /products/{id}`
- `DELETE /products/{id}`
- `GET /customers`
- `POST /customers`
- `PUT /customers/{id}`
- `DELETE /customers/{id}`
- `GET /orders`
- `POST /orders`
- `GET /orders/{id}`

## Notes
- No hardcoded production credentials are included.
- Use environment variables for database connection and Vite API base URL.
