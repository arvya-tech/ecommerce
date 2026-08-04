# Quick Step-by-Step Running Guide

### 1. Start SuperTokens Core Container
```powershell
docker-compose up -d
```

### 2. Initialize PostgreSQL Database
```powershell
python backend/init_db.py
```

### 3. Run Flask Backend API
```powershell
python backend/run.py
```

### 4. Run Next.js Frontend Server
```powershell
cd frontend
cmd.exe /c "npm run dev"
```

Open your browser at `http://localhost:3000`.
