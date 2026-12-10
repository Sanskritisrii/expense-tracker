# Database structure

Database: `expense_tracker` (MongoDB Atlas). Three collections.

## users
Login details. The password is stored only as a bcrypt hash.

| Field | Type | Notes |
|---|---|---|
| `_id` | ObjectId | Created by MongoDB |
| `username` | String | Required, unique |
| `passwordHash` | String | Required, bcrypt hash |
| `name` | String | Shown on the Expenses page |
| `createdAt`, `updatedAt` | Date | Added automatically |

Example:
```json
{ "username": "demo_user", "passwordHash": "$2a$10$...", "name": "Demo User" }
```

## categories
Fills the Expense Category and Expense Sub Category dropdowns.

| Field | Type | Notes |
|---|---|---|
| `_id` | ObjectId | Created by MongoDB |
| `name` | String | Required, unique |
| `subCategories` | Array of String | Sub categories that belong to this category |

Example:
```json
{ "name": "Food", "subCategories": ["Groceries", "Eating out", "Chai and snacks"] }
```

## expenses
One document per expense. The items of an expense are stored inside it, because they are always read and saved together.

| Field | Type | Notes |
|---|---|---|
| `_id` | ObjectId | Created by MongoDB |
| `userId` | ObjectId | The owner (links to `users._id`) |
| `title` | String | Required, up to 100 characters |
| `date` | Date | Required |
| `paymentMode` | String | UPI, Cash, Debit card, Credit card or Net banking |
| `categories` | Array of String | At least one, names from `categories` |
| `subCategories` | Array of String | Must belong to the chosen categories |
| `items` | Array of object | At least one: `name`, `amount` (more than 0), `quantity` (whole number, 1 or more) |
| `createdAt`, `updatedAt` | Date | Added automatically |

Example:
```json
{
  "userId": "ObjectId of the owner",
  "title": "Weekly groceries",
  "date": "2026-11-20",
  "paymentMode": "UPI",
  "categories": ["Food"],
  "subCategories": ["Groceries"],
  "items": [
    { "name": "Rice (5 kg)", "amount": 450, "quantity": 1 },
    { "name": "Vegetables", "amount": 220, "quantity": 2 }
  ]
}
```

An index on `userId` and `date` makes the Expenses list fast. The dump files (`users.json`, `categories.json`, `expenses.json`) are created in this folder by `npm run export`.
