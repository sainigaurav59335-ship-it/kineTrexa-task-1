# BiteDash API Documentation

All request and response bodies are formatted in JSON. Protected routes require a valid JWT token sent in the headers as:
`Authorization: Bearer <token>`

---

## 1. Authentication Endpoints (`/api/auth`)

### Register User
* **Method:** `POST`
* **Route:** `/api/auth/register`
* **Access:** Public
* **Request Body:**
  ```json
  {
    "name": "Jane Doe",
    "email": "jane@example.com",
    "password": "password123",
    "role": "customer"
  }
  ```
* **Success Response (201 Created):**
  ```json
  {
    "success": true,
    "data": {
      "_id": "60d0fe4f53112b2348a04910",
      "name": "Jane Doe",
      "email": "jane@example.com",
      "role": "customer",
      "token": "eyJhbGciOiJIUzI1NiIsIn..."
    }
  }
  ```

### Login User
* **Method:** `POST`
* **Route:** `/api/auth/login`
* **Access:** Public
* **Request Body:**
  ```json
  {
    "email": "jane@example.com",
    "password": "password123"
  }
  ```
* **Success Response (200 OK):**
  ```json
  {
    "success": true,
    "data": {
      "_id": "60d0fe4f53112b2348a04910",
      "name": "Jane Doe",
      "email": "jane@example.com",
      "role": "customer",
      "token": "eyJhbGciOiJIUzI1NiIsIn..."
    }
  }
  ```

### Get Current User Profile
* **Method:** `GET`
* **Route:** `/api/auth/me`
* **Access:** Protected (Customer & Admin)
* **Success Response (200 OK):**
  ```json
  {
    "success": true,
    "data": {
      "_id": "60d0fe4f53112b2348a04910",
      "name": "Jane Doe",
      "email": "jane@example.com",
      "role": "customer"
    }
  }
  ```

---

## 2. Restaurant Endpoints (`/api/restaurants`)

### Get All Restaurants
* **Method:** `GET`
* **Route:** `/api/restaurants`
* **Access:** Public
* **Success Response (200 OK):**
  ```json
  {
    "success": true,
    "count": 1,
    "data": [
      {
        "_id": "60d0fe4f53112b2348a04921",
        "name": "Burger Bistro",
        "cuisine": "Burgers & Fast Food",
        "address": "123 Grill Ave, Foodville",
        "imageUrl": "https://images.unsplash.com...",
        "rating": 4.8
      }
    ]
  }
  ```

### Get Single Restaurant & Menu
* **Method:** `GET`
* **Route:** `/api/restaurants/:id`
* **Access:** Public
* **Success Response (200 OK):**
  ```json
  {
    "success": true,
    "data": {
      "restaurant": {
        "_id": "60d0fe4f53112b2348a04921",
        "name": "Burger Bistro",
        "cuisine": "Burgers & Fast Food",
        "address": "123 Grill Ave, Foodville",
        "imageUrl": "https://images.unsplash.com...",
        "rating": 4.8
      },
      "menu": [
        {
          "_id": "60d0fe4f53112b2348a04930",
          "restaurantId": "60d0fe4f53112b2348a04921",
          "name": "Classic Cheeseburger",
          "description": "Juicy beef patty with melted cheddar...",
          "price": 9.99,
          "category": "Mains",
          "imageUrl": "https://images.unsplash.com...",
          "available": true
        }
      ]
    }
  }
  ```

### Add Restaurant
* **Method:** `POST`
* **Route:** `/api/restaurants`
* **Access:** Protected (Admin only)
* **Request Body:** Same as restaurant fields
* **Success Response (201 Created):** Created Restaurant object

---

## 3. Menu Item Endpoints (`/api/restaurants/:restaurantId/menu`)

### Add Menu Item
* **Method:** `POST`
* **Route:** `/api/restaurants/:restaurantId/menu`
* **Access:** Protected (Admin only)
* **Request Body:**
  ```json
  {
    "name": "Spicy Fries",
    "description": "Crispy French fries dusted in red pepper seasoning.",
    "price": 3.99,
    "category": "Starters",
    "imageUrl": "https://images.unsplash.com...",
    "available": true
  }
  ```
* **Success Response (201 Created):** Created MenuItem object

### Update Menu Item
* **Method:** `PUT`
* **Route:** `/api/restaurants/:restaurantId/menu/:itemId`
* **Access:** Protected (Admin only)

---

## 4. Order Endpoints (`/api/orders`)

### Place Order
* **Method:** `POST`
* **Route:** `/api/orders`
* **Access:** Protected (Customer only)
* **Request Body:**
  ```json
  {
    "restaurantId": "60d0fe4f53112b2348a04921",
    "items": [
      {
        "menuItemId": "60d0fe4f53112b2348a04930",
        "name": "Classic Cheeseburger",
        "quantity": 2,
        "price": 9.99
      }
    ],
    "totalAmount": 23.97,
    "deliveryAddress": "789 Pine Lane, Suite 4",
    "paymentIntentId": "mock_intent_abc123",
    "paymentStatus": "Paid"
  }
  ```
* **Success Response (201 Created):** Created Order object

### Get Customer Order History
* **Method:** `GET`
* **Route:** `/api/orders/my-orders`
* **Access:** Protected (Customer only)

### Get Admin Dashboard Analytics
* **Method:** `GET`
* **Route:** `/api/orders/analytics/summary`
* **Access:** Protected (Admin only)
* **Success Response (200 OK):**
  ```json
  {
    "success": true,
    "data": {
      "totalOrders": 10,
      "totalRevenue": 245.90,
      "statusBreakdown": {
        "Placed": 1,
        "Confirmed": 2,
        "Preparing": 2,
        "Out for Delivery": 1,
        "Delivered": 4
      },
      "popularItems": [
        {
          "name": "Classic Cheeseburger",
          "quantity": 14,
          "revenue": 139.86
        }
      ]
    }
  }
  ```
