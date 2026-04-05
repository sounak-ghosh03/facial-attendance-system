# Quick Reference

## Daily Commands

### Start Backend
```powershell
.\venv311\Scripts\Activate.ps1
cd backend
uvicorn main:app --reload
```
Access: http://localhost:8000

### Start Frontend
```powershell
cd frontend
npm run dev
```
Access: http://localhost:5173

## Development

### Reset Database
```powershell
del backend\attendance.db
# Restart backend to recreate
```

### Add New Dependency
```powershell
# Backend
.\venv311\Scripts\Activate.ps1
pip install <package>
pip freeze > requirements.txt

# Frontend
cd frontend
npm install <package>
```

### View API Documentation
http://localhost:8000/docs

## Testing

### Test Camera
```powershell
python -c "import cv2; cap = cv2.VideoCapture(0); print('OK' if cap.isOpened() else 'FAIL')"
```

### Test Face Recognition
```powershell
python -c "import face_recognition; print('OK')"
```

### Check Python Version
```powershell
python --version  # Should be 3.11.x
```

## Configuration

### Change Camera
Edit `backend/config.py`:
```python
CAMERA_INDEX = 1  # Try 0, 1, 2, etc.
```

### Adjust Recognition Sensitivity
Edit `backend/config.py`:
```python
FACE_RECOGNITION_TOLERANCE = 0.60  # Higher = more lenient
```

### Change Deduplication Window
Edit `backend/config.py`:
```python
ATTENDANCE_DEDUP_HOURS = 2  # Hours between duplicate logs
```

## Troubleshooting

### Port Already in Use
```powershell
# Find process
netstat -ano | findstr :8000

# Kill process
taskkill /PID <PID> /F
```

### Clear Node Modules
```powershell
cd frontend
rmdir /s /q node_modules
npm install
```

### Recreate Virtual Environment
```powershell
deactivate
rmdir /s /q venv311
py -3.11 -m venv venv311
.\venv311\Scripts\Activate.ps1
pip install -r requirements.txt
```

## File Locations

- **Database**: `backend/attendance.db`
- **Student Photos**: `backend/data/known_faces/`
- **Config**: `backend/config.py`
- **Environment**: `backend/.env`

## Useful URLs

- Frontend: http://localhost:5173
- Backend API: http://localhost:8000
- API Docs: http://localhost:8000/docs
- Camera Stream: http://localhost:8000/api/camera/stream
