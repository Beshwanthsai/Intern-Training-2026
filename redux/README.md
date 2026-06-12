# Redux Toolkit CRUD – FakeStore API

A basic vanilla JS + Redux Toolkit application demonstrating full **CRUD operations** using the public [FakeStore API](https://fakestoreapi.com/products).

---

## 📁 Project Structure

```
redux/
├── index.html   → App shell & HTML layout
├── style.css    → Dark-mode styling, glassmorphism cards
├── store.js     → Redux Toolkit store, slice & async thunks
├── app.js       → DOM logic, store subscription, event handlers
└── server.js    → Lightweight Node.js dev server (no dependencies)
```

---

## 🚀 How to Run

```bash
cd redux
node server.js
```

Then open **http://localhost:3000** in your browser.

---

## ✅ CRUD Operations

| Operation | API Call                              | Redux Action          |
|-----------|---------------------------------------|-----------------------|
| Read      | `GET /products`                       | `fetchProducts`       |
| Create    | `POST /products`                      | `createProduct`       |
| Update    | `PUT /products/:id`                   | `updateProduct`       |
| Delete    | `DELETE /products/:id`                | `deleteProduct`       |

---

## 🛠 Tech Stack

- **Vanilla JS** (ES Modules)
- **Redux Toolkit** (via CDN ESM)
- **FakeStore API** (`https://fakestoreapi.com/products`)
- **Node.js** built-in HTTP server (no npm install needed)
