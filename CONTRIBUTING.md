# Contributing Guide

## Development Setup

1. Fork and clone the repository
2. Follow setup instructions in README.md
3. Create a new branch for your feature

## Code Structure

### Backend (FastAPI)

```
backend/
├── db/              # Database layer
│   ├── models.py    # SQLAlchemy models
│   └── database.py  # DB connection & session
├── routes/          # API endpoints
│   ├── camera.py    # Video streaming
│   ├── students.py  # Student CRUD
│   └── attendance.py # Attendance logs
├── services/        # Business logic
│   ├── face_engine.py      # Face detection/recognition
│   ├── attendance.py       # Attendance logging
│   └── session_manager.py  # Session management
└── main.py          # FastAPI app entry point
```

### Frontend (React)

```
frontend/src/
├── pages/           # Route components
│   ├── Dashboard.jsx
│   ├── Students.jsx
│   └── Reports.jsx
├── components/      # Reusable components
│   ├── LiveFeed.jsx
│   ├── MetricCard.jsx
│   ├── Sidebar.jsx
│   └── AttendanceLog.jsx
└── App.jsx          # Main app component
```

## Adding New Features

### Add New API Endpoint

1. Create route in `backend/routes/`:
```python
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from db.database import get_db

router = APIRouter()

@router.get("/your-endpoint")
def your_function(db: Session = Depends(get_db)):
    # Your logic here
    return {"data": "value"}
```

2. Register in `backend/main.py`:
```python
from routes import your_route
app.include_router(your_route.router, prefix="/api/your-route", tags=["your-tag"])
```

### Add New Database Model

1. Define model in `backend/db/models.py`:
```python
class YourModel(Base):
    __tablename__ = "your_table"
    id = Column(Integer, primary_key=True)
    field = Column(String)
```

2. Delete database to recreate:
```powershell
del backend\attendance.db
# Restart backend
```

### Add New Frontend Page

1. Create page in `frontend/src/pages/YourPage.jsx`:
```jsx
export default function YourPage() {
  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold">Your Page</h1>
    </div>
  )
}
```

2. Add route in `frontend/src/App.jsx`:
```jsx
import YourPage from './pages/YourPage'

<Route path="/your-page" element={<YourPage />} />
```

3. Add navigation in `frontend/src/components/Sidebar.jsx`

## Code Style

### Python (Backend)
- Follow PEP 8
- Use type hints where possible
- Keep functions small and focused
- Add docstrings for complex logic

### JavaScript (Frontend)
- Use functional components
- Use hooks (useState, useEffect)
- Keep components small and reusable
- Use Tailwind CSS for styling

## Testing

### Test Backend
```powershell
# Test imports
python -c "from services.face_engine import FaceEngine; print('OK')"

# Test API
# Start backend, then visit http://localhost:8000/docs
```

### Test Frontend
```powershell
cd frontend
npm run build  # Check for build errors
```

## Common Tasks

### Add Python Dependency
```powershell
.\venv311\Scripts\Activate.ps1
pip install package-name
pip freeze > requirements.txt
```

### Add Frontend Dependency
```powershell
cd frontend
npm install package-name
```

### Modify Face Recognition Logic
Edit `backend/services/face_engine.py`:
- `register_face()`: Face enrollment
- `identify_faces()`: Face matching
- Adjust confidence threshold in config

### Modify Attendance Logic
Edit `backend/services/attendance.py`:
- `log_attendance()`: Attendance logging
- Adjust deduplication window in config

## Pull Request Guidelines

1. Create feature branch: `git checkout -b feature/your-feature`
2. Make changes and test thoroughly
3. Commit with clear messages
4. Push and create PR
5. Describe changes and testing done

## Performance Optimization

### Backend
- Use database indexes for frequent queries
- Cache face encodings in memory
- Use async/await for I/O operations
- Profile with `cProfile` for bottlenecks

### Frontend
- Use React.memo for expensive components
- Debounce API calls
- Lazy load images
- Use production build for deployment

## Debugging

### Backend Errors
```powershell
# Check logs in terminal
# Add print statements
# Use Python debugger:
import pdb; pdb.set_trace()
```

### Frontend Errors
- Check browser console (F12)
- Use React DevTools extension
- Add console.log statements

## Deployment

### Backend (Production)
1. Use PostgreSQL instead of SQLite
2. Set proper CORS origins
3. Use environment variables
4. Deploy to AWS/Heroku/DigitalOcean
5. Use gunicorn/uvicorn workers

### Frontend (Production)
1. Build: `npm run build`
2. Deploy `dist/` folder to Netlify/Vercel
3. Set API URL environment variable

## Questions?

- Check README.md for setup
- Check QUICK_REFERENCE.md for commands
- Review existing code for patterns
- Open an issue for discussion
