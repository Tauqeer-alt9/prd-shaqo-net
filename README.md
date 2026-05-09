# ShaqoNet Platform

ShaqoNet is a comprehensive platform for managing jobs, tenders, and marketplace services. It features a React Native (Expo) frontend and a Node.js/Express backend with MySQL database integration.

## 🚀 Getting Started

Follow these instructions to get the project up and running on your local machine.

### Prerequisites

- **Node.js** (v18 or higher recommended)
- **npm** or **yarn**
- **MySQL Server** (XAMPP, WAMP, or standalone MySQL)

---

## 🛠️ Installation & Setup

### 1. Clone the Repository
```bash
git clone https://github.com/Tauqeer-alt9/shaqonet-application.git
cd shaqonet-application
```

### 2. Database Setup
1. Open your MySQL management tool (e.g., phpMyAdmin).
2. Create a new database named `shaqo_db`.
3. Import the SQL schema found in `backend/database.sql`.
   - This will create the `users` table and insert some test data.

### 3. Backend Configuration
1. Navigate to the backend directory:
   ```bash
   cd backend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Configure Environment Variables:
   - Create a `.env` file in the `backend` folder (if it doesn't exist).
   - Add your database credentials:
     ```env
     PORT=5000
     DB_HOST=localhost
     DB_USER=your_mysql_username
     DB_PASSWORD=your_mysql_password
     DB_NAME=shaqo_db
     JWT_SECRET=your_secret_key
     ```
4. Start the Backend Server:
   ```bash
   npm run dev
   ```
   *The server will run on [http://localhost:5000](http://localhost:5000)*

### 4. Frontend Configuration
1. Open a new terminal and navigate to the frontend directory:
   ```bash
   cd ../frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the Expo Development Server:
   ```bash
   npm run web
   ```
   *The application will open in your default browser at [http://localhost:8081](http://localhost:8081)*

---

## 📱 Features

- **Authentication**: Secure Login and Registration.
- **Job Board**: Browse and view detailed job listings.
- **Tender Management**: Explore and apply for various tenders.
- **Marketplace**: Access a range of services and marketplace items.
- **Responsive UI**: Optimized for both mobile and web views with a "Corporate Clean" aesthetic.

## 🏗️ Tech Stack

- **Frontend**: React Native, Expo, Lucide Icons, React Navigation.
- **Backend**: Node.js, Express, MySQL, JWT for Auth.
- **Styling**: Custom Theme-based styling for consistent design language.

---

## 📝 License

This project is for development and prototyping purposes.
