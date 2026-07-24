# Database Schema Documentation

This document describes the Mongoose models used in the **BiteDash** application. The database is organized into five main collections: `users`, `restaurants`, `menuitems`, and `orders`.

---

## 1. Users Collection (`users`)
Stores user credentials, contact profile information, and roles for access control.

| Field Name | Type | Description | Constraints |
| :--- | :--- | :--- | :--- |
| `name` | `String` | Full name of the user | Required, trimmed |
| `email` | `String` | Unique login email address | Required, unique, lowercase, regex-validated |
| `password` | `String` | Bcrypt-hashed password | Required, min-length 6, excluded by default queries |
| `role` | `String` | User access level | Enum: `['customer', 'admin']`, default: `'customer'` |
| `createdAt` | `Date` | Timestamp when user registered | Default: `Date.now` |

---

## 2. Restaurants Collection (`restaurants`)
Stores information about eateries listing their services on the platform.

| Field Name | Type | Description | Constraints |
| :--- | :--- | :--- | :--- |
| `name` | `String` | Business name of the restaurant | Required, trimmed |
| `cuisine` | `String` | Types of food served (e.g. Italian, Sushi) | Required, trimmed |
| `address` | `String` | Street location address | Required |
| `imageUrl` | `String` | URL of the cover photo | Required |
| `rating` | `Number` | Star rating (out of 5) | Min: 0, Max: 5, default: `4.5` |
| `createdAt` | `Date` | Timestamp of registration | Default: `Date.now` |

---

## 3. MenuItems Collection (`menuitems`)
Stores individual menu items belonging to specific restaurants.

| Field Name | Type | Description | Constraints |
| :--- | :--- | :--- | :--- |
| `restaurantId` | `ObjectId` | Reference to the parent `Restaurant` | Required, ref: `'Restaurant'` |
| `name` | `String` | Title of the dish | Required, trimmed |
| `description`| `String` | Summary of ingredients or taste | Required |
| `price` | `Number` | Dollar amount of the item | Required, min: 0 |
| `category` | `String` | Classification (e.g. Mains, Beverages) | Required, trimmed |
| `imageUrl` | `String` | URL photo of the dish | Required |
| `available` | `Boolean` | Visibility status for customer cart addition | Default: `true` |
| `createdAt` | `Date` | Timestamp of item creation | Default: `Date.now` |

---

## 4. Orders Collection (`orders`)
Stores individual purchase details, shipping addresses, statuses, and payment reference numbers.

| Field Name | Type | Description | Constraints |
| :--- | :--- | :--- | :--- |
| `userId` | `ObjectId` | Customer placing the order | Required, ref: `'User'` |
| `restaurantId` | `ObjectId` | Restaurant preparing the order | Required, ref: `'Restaurant'` |
| `items` | `Array` | Sub-documents of items ordered | See below |
| `totalAmount` | `Number` | Total check amount paid | Required |
| `deliveryAddress`| `String` | Destination address for delivery | Required |
| `status` | `String` | Order fulfillment stage | Enum: `['Placed', 'Confirmed', 'Preparing', 'Out for Delivery', 'Delivered']`, default: `'Placed'` |
| `paymentStatus` | `String` | Status of credit transaction | Enum: `['Pending', 'Paid', 'Failed']`, default: `'Pending'` |
| `paymentIntentId`| `String` | Stripe payment transaction ID | Optional |
| `createdAt` | `Date` | Timestamp of order creation | Default: `Date.now` |

### `items` Sub-schema Array
Each order item is saved as:
- `menuItemId`: `ObjectId` (ref: `'MenuItem'`, required)
- `name`: `String` (required)
- `quantity`: `Number` (required, min: 1)
- `price`: `Number` (required)
