# Full-Stack Web App

Ứng dụng web full-stack gồm **React** (frontend), **Node.js + Express** (backend), giao tiếp qua **REST API**.

## Cấu trúc

```
testjavascript/
├── backend/          # Node.js + Express
│   ├── server.js     # Entry point
│   ├── data/products.json
│   └── routes/       # API routes
├── frontend/         # React (Vite)
│   └── src/
└── README.md
```

## Dữ liệu

Sản phẩm lưu trong **backend/data/products.json** (không dùng database).

## REST API (Backend)

| Method | Endpoint         | Mô tả           |
|--------|------------------|------------------|
| GET    | /api/products    | Lấy danh sách   |
| GET    | /api/products/:id| Lấy theo ID     |
| POST   | /api/products    | Tạo mới         |
| PUT    | /api/products/:id| Cập nhật        |
| DELETE | /api/products/:id| Xóa             |

## Chạy dự án

### 1. Backend

```bash
cd backend
npm install
npm run dev
```

Server chạy tại **http://localhost:3001**

### 2. Frontend

```bash
cd frontend
npm install
npm run dev
```

App chạy tại **http://localhost:5173**

Frontend dùng Vite proxy để gọi `/api/*` sang backend, tránh CORS khi dev.

## Công nghệ

- **Frontend:** React 18, Vite
- **Backend:** Node.js, Express
- **Giao tiếp:** REST API (JSON)
