# 🚀 Shaqo Net - The Premium Intelligence-First Career Platform

Welcome to **Shaqo Net**, a full-stack career platform designed with premium visual aesthetics and a high-performance relational backend architecture. This prototype features state-of-the-art Web3/SaaS portfolio profile cards, responsive real-time job pipelines, and automated database sync structures.

---

## 🎨 Key Features & Architectural Highlights

### 1. 🌟 Ultra-Premium modern Profile Page (`profile.html`)
- **Sleek Cards & Shadows**: Complete redesign upgrading retro blocky lines to soft `rounded-3xl` cards, fine `border-slate-100` framing, and subtle micro-shadows.
- **Teal-Navy Abstract Gradients**: Dynamic blurred background header which scales gracefully across viewports.
- **Floating Glass Rail**: Re-engineered the side intelligence panel using premium blurred backdrops (`backdrop-blur-md`).
- **Glassmorphic Edit Modal**: Absolute center popup with elegant input fields and custom bouncing active CTA buttons.

### 2. ⚡ Real-Time Applications Modal (`index.html`)
- Smooth interactive dialog enabling users to apply to active vacancies.
- Dynamic AJAX interpolation loading live opportunities directly from MySQL.

### 3. 🛡️ Network Agnostic Dynamic Host Routing
- Automatically resolves local vs. remote endpoints using `window.location.hostname`. Fully agnostic, allowing portable deployments.

---

## 🛠️ Full-Stack Backend Setup (Flask & MySQL)

The backend is fully designed in Python Flask and connects directly to a MySQL database to persistent-store all application pipelines, user bio metrics, and jobs.

### 📁 Directory Layout
```
├── backend-flask/
│   ├── app.py             # Main Flask server with API routers
│   ├── models.py          # SQLAlchemy schemas (User, Profile, Jobs, etc.)
│   └── requirements.txt   # Dependency configurations
└── frontend-web/          # Redesigned premium client assets
```

### 1. Database Requirements
Configure your local or cloud MySQL instance:
- **Database Name**: `shaqo_net`
- **Default Database User**: `shaqo_admin`
- **Secure Password**: `ShaqoSecure2026!`

### 2. Install Dependencies
Make sure you have Python 3.8+ installed on your server, then run:
```bash
pip install -r backend-flask/requirements.txt
```

### 3. Start the Backend API Server
Launch the Flask engine on port `5000`:
```bash
python3 backend-flask/app.py
```
*Note: The backend automatically checks for the existence of your MySQL database tables on startup. If they do not exist, SQLAlchemy will dynamically initialize and construct them for you!*

### 4. Serve the Frontend
Serve the files inside the `frontend-web/` directory using any static web server (such as Nginx, Apache, or Python's built-in server):
```bash
cd frontend-web
python3 -m http.server 8080 -b 0.0.0.0
```

---

## 🔑 Database Schema Reference

The MySQL persistent layer maps the following relationships:
- **`User` ➔ `Profile`** *(One-to-One)*: Automatically holds first/last name, phone records, preferred domain, and focus streams.
- **`Jobs` ➔ `Applications`** *(One-to-Many)*: Tracks applications submitted in real-time.
- **`Tenders`**: Contains procurement information.
- **`Products`**: Tracks goods sold in the marketplace.

---

## 🔒 Security & Git Management
Temporary file states, local sqlite caches, and virtual environments are excluded from version control using a structured `.gitignore` rule set:
- Python local virtual environments (`venv/`) are ignored.
- Database logs and SQLite test blocks are ignored.
- Plaintext credentials and authentication tokens are kept strictly secure.
