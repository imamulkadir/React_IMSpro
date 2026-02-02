# Inventory Pro: The Definitive User Manual

**Version:** 2.0 (Premium Enterprise Edition)  
**Last Updated:** February 2026  
**Confidentiality:** Internal Use Only

---

## 📚 Document Overview
This extensive manual serves as the single source of truth for all **Inventory Pro** operations. It is designed for Users, Managers, and System Administrators who require deep knowledge of system behaviors, validation rules, and business logic.

### 📖 Table of Contents
1.  **System Access & Security**
    *   [Authentication Flow](#authentication-flow)
    *   [Session Management](#session-management)
    *   [Role-Based Permissions](#role-based-permissions)
2.  **Dashboard Intelligence**
    *   [Financial Metrics Logic](#financial-metrics-logic)
    *   [Inventory Health Indicators](#inventory-health-indicators)
    *   [Visual Data Interpretations](#visual-data-interpretations)
3.  **Inventory Directory (Deep Dive)**
    *   [Product Data Schema](#product-data-schema)
    *   [Create/Edit Validation Rules](#createedit-validation-rules)
    *   [Bulk Import Specifications](#bulk-import-specifications)
    *   [Deletion Safety Protocols](#deletion-safety-protocols)
4.  **Transaction Management (Core Engine)**
    *   [The "Stock In" Workflow](#the-stock-in-workflow)
    *   [The "Stock Out" Workflow](#the-stock-out-workflow)
    *   [Validation & Constraints](#validation--constraints)
    *   [Quick-Add Features](#quick-add-features)
5.  **Partners Database**
    *   [Supplier CRM](#supplier-crm)
    *   [Customer CRM](#customer-crm)
6.  **Reporting & Auditing**
    *   [Report Generation Engine](#report-generation-engine)
    *   [Financial Reconciliation](#financial-reconciliation)
    *   [Activity Audit Trails](#activity-audit-trails)
7.  **Troubleshooting & Error Codes**

---

## 1. System Access & Security

### Authentication Flow
The system uses **JWT (JSON Web Token)** encryption, complying with modern security standards.
*   **Email Field**: Validates format (`user@domain.com`). Case-insensitive.
*   **Password Field**:
    *   Min Length: 6 characters.
    *   Click the **Eye Icon** to toggle visibility.
*   **Encryption**: Passwords are hashed using `bcrypt` (never stored in plain text).

### Session Management
*   **Standard Login**: Session expires after 24 hours of inactivity.
*   **"Remember Me"**: Extends session token validity to **30 days** on the specific device.
*   **Force Logout**: Changing a password on one device does not immediately invalidate other active sessions until they naturally expire or the user logs out.

### Role-Based Permissions
| Feature | Admin Role | User Role |
| :--- | :---: | :---: |
| View Inventory | ✅ | ✅ |
| Create Transactions | ✅ | ✅ |
| Edit Products | ✅ | ✅ |
| **Delete Products** | ✅ | ✅ |
| **Manage Users** | ✅ | ❌ |
| **Company Settings** | ✅ | ❌ |
| **View Audit Logs** | ✅ | ❌ |
| **Clear Old Logs** | ✅ | ❌ |

---

## 2. Dashboard Intelligence

The Dashboard aggregates data from `Products`, `Transactions`, and `ActivityLogs`.

### Financial Metrics Logic
*   **Total Store Value**: $\sum (Product.Quantity \times Product.Price)$
    *   *Significance*: Represents the liquidatable asset value of your current warehouse.
    *   *Update Frequency*: Real-time (instant).
*   **Low Stock Items**: Count of unique SKUs where `Quantity < 10`.
*   **Out of Stock**: Count of unique SKUs where `Quantity == 0`.

### Visual Data Interpretations
*   **Stock Distribution (Pie Chart)**: Grouping by `Category`.
    *   *Usage*: Identify over-invested categories.
*   **Sales Overview (Bar Chart)**: Aggregates `Stock Out` transactions for the last 6 months.

---

## 3. Inventory Directory (Deep Dive)

### Product Data Schema
When adding a product, the following fields are required/optional:

| Field | Type | Required | Validation / Behavior |
| :--- | :--- | :---: | :--- |
| **Name** | Text | ✅ | Max 100 chars. Unique names recommended but not enforced. |
| **SKU** | Alphanumeric | ✅ | **MUST BE UNIQUE**. System prevents duplicates. Used for scanning. |
| **Category** | Dropdown | ✅ | Options: Electronics, Clothing, Home, Food, Other. |
| **Price** | Currency | ✅ | Must be $\ge 0$. Used for sales revenue calculation. |
| **Quantity** | Integer | ✅ | Initial stock count. Must be $\ge 0$. |
| **Supplier** | Dropdown | ❌ | Links to Supplier DB. Allows "Quick Add" of new suppliers. |
| **Image**| URL | ❌ | HTTPS link to valid image file (JPG/PNG). |
| **Description** | Text Area | ❌ | Internal notes, location in warehouse, etc. |

### Bulk Import Specifications
The **Import CSV** feature parses files strictly.
*   **File Format**: `.csv` (Comma Separated Values) only.
*   **Header Row**: Must match exactly: `name, sku, category, price, quantity, description`.
*   **Error Handling**:
    *   If *any* SKU in the CSV already exists, the row acts as an **Update** (if backend logic supports) or **Reject** (depending on version). *Current Version: Rejects duplicates.*
    *   If a row has missing required data, it is skipped.

### Deletion Safety Protocols
*   **Single Delete**: Trash icon triggers a browser confirmation dialog.
*   **Bulk Delete**:
    *   Requires selecting items via checkboxes.
    *   Triggers a **High-Warning Modal**.
    *   Action is **Irreversible**.

---

## 4. Transaction Management (Core Engine)

Transactions are immutable records of inventory movement.

### The "Stock In" Workflow
**Purpose**: Replenishing inventory from suppliers.
1.  **Select Type**: "Stock In (Buys)". *Green Indicator*.
2.  **Product**: Dropdown shows `Name` + `(Current Stock)`.
3.  **Supplier**: Dropdown lists active suppliers.
    *   *Feature*: **Quick Add (+) button** allows creating a new supplier instantly without leaving the screen.
4.  **Quantity**: Number of units received.
5.  **Cost**: Defaults to the Product's current price, but can be overridden if the purchase cost differs.
    *   *Logic*: Increasing stock does **not automatically change** the product's selling price in the master catalog.
6.  **Effect**: `Product.Quantity` increases by input amount.

### The "Stock Out" Workflow
**Purpose**: Selling inventory to customers.
1.  **Select Type**: "Stock Out (Sales)". *Red Indicator*.
2.  **Product**: Searchable dropdown.
3.  **Customer**: Link to Customer DB. Quick Add available.
4.  **Validation**:
    *   If `Input Quantity > Current Stock`, the system **blocks** the transaction.
    *   *Error Message*: "Insufficient stock".
5.  **Effect**: `Product.Quantity` decreases by input amount.

---

## 5. Partners Database

### Supplier CRM
*   **Use Case**: Managing vendors, wholesalers, and manufacturers.
*   **Primary Key**: `Email` (should be unique).
*   **Quick Actions**: From the specific supplier row, you can view their generic details. (Future: See purchase history).

### Customer CRM
*   **Use Case**: Retail clients, B2B partners.
*   **Data Points**: Name, Email, Phone, Address.
*   **Importance**: Critical for **Sales Reports** to group revenue by client.

---

## 6. Reporting & Auditing

### Report Generation Engine
The system uses client-side PDF generation via the browser's Print API.
*   **Date Filters**:
    *   *Start Date*: 00:00:00 of selected day.
    *   *End Date*: 23:59:59 of selected day.
*   **Stock Report**: Snapshot of absolute current state.
*   **Sales Report**: Sums all `Stock Out` transactions within range.
    *   *Total Revenue*: $\sum (Tx.Qty \times Tx.Price)$
*   **Purchase Report**: Sums all `Stock In` transactions within range.
    *   *Total Spend*: $\sum (Tx.Qty \times Tx.Price)$

### Activity Audit Trails
(Admin Only)
*   **Scope**: Tracks `Create`, `Update`, `Delete`, `Login`, `Logout`.
*   **Entities Tracked**: `Product`, `Transaction`, `User`, `Company`, `Supplier`, `Customer`.
*   **Analysis**:
    *   *Who*: User Name.
    *   *What*: Action Type (e.g., "Updated Product Price").
    *   *When*: Exact ISO timestamp.
    *   *Payload*: JSON dump of changed fields (if configured).

---

## 7. Troubleshooting & Error Codes

| Error Message | Meaning | Logic / Solution |
| :--- | :--- | :--- |
| **"Invalid Credentials"** | Login Failed. | Email/Password mismatch. Check Caps Lock. |
| **"Network Error"** | API Unreachable. | Server is down or internet connection lost. Refesh page. |
| **"Duplicate SKU"** | Creation Failed. | A product with this SKU already exists. Use a different code. |
| **"Insufficient Stock"** | Sale Blocked. | You tried to sell 5 units but only have 4. Check physical inventory. |
| **"Token Expired"** | Session Ended. | Security timeout. Please log in again. |
| **"502 Bad Gateway"** | Deployment Error. | (Cloud) The backend is waking up. Wait 60s and refresh. |

---
**End of Document**
