# Inventory Management System (IMS)

A full-stack, comprehensive Inventory Management System built to help businesses track stock, manage suppliers/customers, and visualize financial health.

## 🚀 Features

### Core Management
- **Dashboard**: Real-time overview of total stock, value, and low-stock alerts with visual charts.
- **Product Management**: 
  - Complete CRUD operations.
  - **Bulk Operations**: Import products via CSV and bulk delete capabilities.
  - Search, filter, and sort by category, price, or quantity.
- **Transactions**: Record Stock In (Purchases) and Stock Out (Sales) with automatic inventory updates.
- **Partners**: Manage Suppliers and Customers with detailed contact info.

### Advanced Features
- **Smart Notifications**: 
  - Real-time alerts for low stock and out-of-stock items.
  - **Click-to-Action**: Open product update modals directly from the notification dropdown.
  - Filter alerts or mark/clear them easily.
- **Reporting**:
  - Detailed Sales, Purchase, and Stock reports.
  - **Date Filtering**: Custom range analysis.
  - **Export**: Download reports as CSV for external analysis.
- **User Management & Security**: 
  - Role-based access (Admin vs Staff).
  - Secure Authentication (JWT, bcrypt).
  - **Activity Logs**: Audit trail of who did what and when.

## 🛠️ Tech Stack

**Frontend**
- **Framework**: React 19 (Vite)
- **Styling**: Tailwind CSS 4
- **Icons**: Lucide React
- **Charts**: Recharts
- **State**: React Context API
- **Routing**: React Router DOM 7

**Backend**
- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: MongoDB (Mongoose)
- **Auth**: JWT (JSON Web Tokens)
- **Security**: Bcrypt.js, CORS

## 📂 Project Structure

```bash
IMS/
├── client/                 # Frontend Application
│   ├── src/
│   │   ├── components/     # Reusable UI components (Modals, Navbar, etc.)
│   │   ├── context/        # Global State (AuthContext)
│   │   ├── layouts/        # Main Layout wrappers
│   │   ├── pages/          # Route views (Dashboard, ProductList, etc.)
│   │   └── App.jsx         # Main Router configuration
│   └── package.json        # Frontend Dependencies
│
└── server/                 # Backend API
    ├── middleware/         # Auth verification & Activity Logging
    ├── models/             # Database Schemas (User, Product, Transaction)
    ├── routes/             # API Endpoints (auth, products, stats)
    ├── server.js           # Entry point & Database connection
    └── package.json        # Backend Dependencies
```

## 📦 MongoDB Architecture

The application uses **Mongoose** to model application data. The database layer is designed for relational consistency within a NoSQL environment.

### Data Models
1.  **User**: Stores authentication details, roles (`admin/staff`), and profile data (avatar).
2.  **Product**: Inventory items with `sku`, `price`, `quantity`, and relations to `Supplier` and `ActivityLog`.
3.  **Transaction**: Records stock movements (`IN`/`OUT`) with calculation of total value at the time of transaction.
4.  **Supplier / Customer**: Directory of business partners linked to products and transactions.
5.  **ActivityLog**: Audit trail capturing *who* modified *what* resources.
6.  **Company**: Stores singleton configuration for branding (Name, Logo, Phone) used in invoices.

### Database Connection
The server automatically connects to MongoDB using the connection string provided in `.env`.
It includes robust error handling and auto-seeding for the initial Admin account.

## ⚡ Getting Started

### Prerequisites
- [Node.js](https://nodejs.org/) (v16+)
- [MongoDB](https://www.mongodb.com/) (Local or Atlas)

### Installation

1.  **Clone the repository**
    ```bash
    git clone <repository-url>
    cd IMS
    ```

2.  **Setup Backend**
    ```bash
    cd server
    npm install
    ```
    Create a `.env` file in the `server` directory:
    ```env
    PORT=5000
    # Local MongoDB
    MONGO_URI=mongodb://localhost:27017/ims_db
    
    # OR MongoDB Atlas (Cloud)
    # MONGO_URI=mongodb+srv://<username>:<password>@cluster0.mongodb.net/ims_db
    
    JWT_SECRET=your_super_secret_key_123

    # Optional: Initial Admin Credentials (defaults to admin@mail.com / admin1234)
    ADMIN_EMAIL=admin@company.com
    ADMIN_PASSWORD=secure_password_here
    ```

    > **Note**: If `ims_db` does not exist, MongoDB will create it automatically when the first data is inserted.

3.  **Setup Frontend**
    ```bash
    cd ../client
    npm install
    ```

### Running the Application

1.  **Start Backend**
    ```bash
    # Terminal 1
    cd server
    npm run dev  # Runs with nodemon
    ```

2.  **Start Frontend**
    ```bash
    # Terminal 2
    cd client
    npm run dev
    ```

3.  Access the app at `http://localhost:5173`

## 🛡️ Default Credentials
*(If creating a fresh database)*
- Register a new user via the Signup page. The first user typically functions as an Admin depending on your logic, or update the role manually in MongoDB to `admin` for full access to Settings.

## 📝 Usage Guide
- **Importing Products**: Go to the *Products* page, download the CSV Template, fill it out, and upload it via the "Import CSV" button.
- **Reports**: Navigate to *Reports*, select your date range, and click "Filter" to see data. Use "Print" to get a clean hard copy.
