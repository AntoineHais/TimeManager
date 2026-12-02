# TimeManager - Application de gestion du temps

Application full-stack de gestion du temps avec badge IN/OUT, statistiques et dashboards multi-rôles.

## Technologies

**Backend:**
- Node.js + Express + TypeScript
- SQLite
- JWT (cookies httpOnly)
- Bcrypt

**Frontend:**
- React + TypeScript
- Axios
- Recharts
- React Router

## Démarrage rapide avec Docker

### Prérequis
- Docker Desktop installé
- Git (optionnel)

### Lancer l application
```bash
# Démarrer tous les services
docker-compose up

# L application sera accessible sur :
# - Frontend: http://localhost:3000
# - Backend API: http://localhost:5000
```

### Arrêter l application
```bash
# Arrêter les conteneurs
docker-compose down

# Arrêter et supprimer les volumes
docker-compose down -v
```

## Démarrage manuel (sans Docker)

### Backend
```bash
cd backend
npm install
npm run dev
```

Le backend démarre sur `http://localhost:5000`

### Frontend
```bash
cd frontend
npm install
npm start
```

Le frontend démarre sur `http://localhost:3000`

## Comptes de test

### Admin
- Email: `admin@timemanager.com`
- Password: `admin123`

### Manager (Équipe Jour)
- Email: `manager.day@timemanager.com`
- Password: `manager123`

### Employee
- Email: `alice.bernard@timemanager.com`
- Password: `employee123`

## Fonctionnalités

### Employee
- Badge IN/OUT
- Visualisation des heures (graphiques par jour/semaine)
- KPIs personnels

### Manager
- Statistiques de l équipe
- Suivi des membres
- Vue d ensemble des performances

### Admin
- Gestion des utilisateurs (CRUD)
- Gestion des équipes (CRUD)
- Statistiques globales
- Top 10 utilisateurs

## Architecture
```
TimeManager/
├── backend/          # API REST Node.js
│   ├── src/
│   │   ├── controllers/
│   │   ├── services/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── middlewares/
│   │   └── utils/
│   └── database/     # SQLite DB
├── frontend/         # Application React
│   └── src/
│       ├── api/
│       ├── components/
│       ├── pages/
│       ├── context/
│       └── hooks/
└── docker-compose.yml
```

## API Endpoints

**Auth:** `/api/auth/*`
**Badge:** `/api/badge/*`
**Users:** `/api/users/*`
**Teams:** `/api/teams/*`
**Sessions:** `/api/sessions/*`
**Stats:** `/api/stats/*`

## Licence

MIT
