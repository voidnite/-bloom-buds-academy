# Bloom Buds Academy

A full-stack web application for Bloom Buds Academy. The frontend is built with React and Vite; the backend is built with Django and Django REST Framework.

---

## Project Structure

```
bloom-buds-academy/
├── frontend/          # React + Vite single-page application
├── backend/           # Django + DRF REST API
├── docs/              # Additional documentation
├── .gitignore         # Root-level git ignore rules
└── README.md          # This file
```

---

## Prerequisites

| Tool | Minimum version |
|------|----------------|
| Node.js | 18.x |
| npm | 9.x |
| Python | 3.11 |
| pip | 23.x |

---

## Getting Started

### 1. Clone the repository

```bash
git clone <repository-url>
cd bloom-buds-academy
```

---

### 2. Frontend setup

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

The development server starts at **http://localhost:5173** by default.

| Script | Description |
|--------|-------------|
| `npm run dev` | Start Vite development server |
| `npm run build` | Build for production (outputs to `dist/`) |
| `npm run preview` | Preview the production build locally |

---

### 3. Backend setup

```bash
cd backend

# Create and activate a virtual environment
python -m venv .venv

# Windows (PowerShell)
.venv\Scripts\Activate.ps1

# macOS / Linux
source .venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Configure environment
cp .env.example .env
# Edit .env and fill in your values

# Run database migrations
python manage.py migrate

# Create a superuser (optional)
python manage.py createsuperuser

# Start the development server
python manage.py runserver
```

The API server starts at **http://localhost:8000** by default.

---

## Environment Variables

Both `frontend/.env.example` and `backend/.env.example` list the required environment variables.  
Copy each file to `.env` and fill in real values before running. Never commit `.env` files.

---

## Apps (Backend)

| App | Purpose |
|-----|---------|
| `accounts` | User authentication and profiles |
| `registrations` | Student enrolment and registration |
| `tutors` | Tutor profiles and management |
| `testimonials` | Student and parent testimonials |
| `resources` | Learning resources and materials |

---

## Notes

- The frontend and backend are fully decoupled and can be deployed independently.
- The frontend communicates with the backend exclusively through the REST API.
- See `docs/README.md` for further documentation.
