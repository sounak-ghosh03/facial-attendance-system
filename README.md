# Face Attendance System

Real-time face detection and attendance management system using OpenCV and FastAPI.

## Features

- **Real-time Face Detection**: Live camera feed with face recognition
- **Automatic Attendance**: Logs attendance when face is recognized (>85% confidence)
- **Student Management**: Add/remove students with photo enrollment
- **Attendance Reports**: View daily attendance logs and statistics
- **Deduplication**: Prevents duplicate logs within 1-hour window
- **Unknown Face Tracking**: Logs unrecognized faces separately

## Tech Stack

**Backend:**
- FastAPI (REST API)
- SQLAlchemy (ORM)
- OpenCV (Face Detection)
- SQLite (Database)

**Frontend:**
- React 18
- Vite
- Tailwind CSS
- React Router

## Prerequisites

- **Python 3.11** (Required - dlib doesn't support 3.14 yet)
- **Node.js 18+**
- **Webcam**

## Quick Setup

### 1. Install Python 3.11

Download from: https://www.python.org/downloads/release/python-3119/

Verify installation:
```powershell
py -3.11 --version
```

### 2. Backend Setup

```powershell
# Create virtual environment
py -3.11 -m venv venv311
.\venv311\Scripts\Activate.ps1

# Install dependencies
pip install -r requirements.txt

# Start backend
cd backend
uvicorn main:app --reload
```

Backend runs at: http://localhost:8000

### 3. Frontend Setup

Open a new terminal:

```powershell
cd frontend
npm install
npm run dev
```

Frontend runs at: http://localhost:5173

## Usage

1. **Add Students**
   - Navigate to Students page
   - Enter student ID (e.g., "CSB001"), name, and department
   - Upload a clear face photo
   - Click "Add Student"

2. **Live Detection**
   - Go to Dashboard
   - Allow camera access when prompted
   - System automatically detects and recognizes faces

3. **View Attendance**
   - Dashboard shows real-time metrics
   - Reports page displays today's attendance logs

## Project Structure

```
face-attendance/
├── backend/
│   ├── db/
│   │   ├── models.py          # Student & AttendanceLog models
│   │   └── database.py        # SQLAlchemy setup
│   ├── routes/
│   │   ├── camera.py          # Video streaming endpoint
│   │   ├── students.py        # Student CRUD operations
│   │   └── attendance.py      # Attendance logs & stats
│   ├── services/
│   │   ├── face_engine.py     # Face detection & recognition
│   │   ├── attendance.py      # Attendance logging logic
│   │   └── session_manager.py # Session management
│   ├── data/known_faces/      # Student photos
│   ├── config.py              # Configuration settings
│   ├── main.py                # FastAPI application
│   └── attendance.db          # SQLite database
├── frontend/
│   └── src/
│       ├── pages/
│       │   ├── Dashboard.jsx  # Live feed & metrics
│       │   ├── Students.jsx   # Student management
│       │   └── Reports.jsx    # Attendance reports
│       ├── components/
│       │   ├── LiveFeed.jsx   # Camera stream component
│       │   ├── MetricCard.jsx # Dashboard metrics
│       │   ├── Sidebar.jsx    # Navigation
│       │   └── AttendanceLog.jsx # Recent logs
│       └── App.jsx            # Main app component
└── venv311/                   # Python virtual environment
```

## API Endpoints

### Camera
- `GET /api/camera/stream` - MJPEG video stream with face detection

### Students
- `POST /api/students/` - Add new student with face encoding
- `GET /api/students/` - List all students
- `DELETE /api/students/{id}` - Remove student

### Attendance
- `GET /api/attendance/today` - Today's attendance records
- `GET /api/attendance/recent` - Last 10 attendance logs
- `GET /api/attendance/stats` - Dashboard statistics

## Configuration

Edit `backend/config.py` to customize:

```python
# Face Recognition
FACE_RECOGNITION_TOLERANCE = 0.55  # 0.4-0.6 recommended
FACE_DETECTION_MODEL = "hog"       # "hog" or "cnn"

# Attendance
ATTENDANCE_DEDUP_HOURS = 1         # Deduplication window

# Camera
CAMERA_INDEX = 0                   # 0=default, 1=external
CAMERA_WIDTH = 640
CAMERA_HEIGHT = 480
```

## Database Schema

**Student Table:**
```sql
id          VARCHAR (Primary Key)  -- e.g., "CSB001"
name        VARCHAR
dept        VARCHAR
encoding    BLOB                   -- Pickled face vector
photo_path  VARCHAR
created_at  DATETIME
```

**AttendanceLog Table:**
```sql
id          INTEGER (Primary Key)
student_id  VARCHAR (Foreign Key)
timestamp   DATETIME
confidence  FLOAT                  -- 0.0 to 1.0
is_unknown  BOOLEAN
session_id  VARCHAR
```

## How It Works

1. **Face Enrollment**: When adding a student, the system:
   - Detects face in uploaded photo using Haar Cascade
   - Extracts 128-dimensional face encoding
   - Normalizes and stores as pickled binary in database

2. **Face Recognition**: During live detection:
   - Captures frame from camera
   - Detects all faces in frame
   - Extracts encoding for each face
   - Compares with known encodings using cosine similarity
   - Matches if confidence > 85%

3. **Attendance Logging**: When face is recognized:
   - Checks if already logged in last 1 hour (deduplication)
   - Logs attendance with timestamp and confidence score
   - Updates dashboard metrics in real-time

## Troubleshooting

### Python 3.11 not found
```powershell
# Check available Python versions
py --list

# Install Python 3.11 if missing
# Download from: https://www.python.org/downloads/release/python-3119/
```

### dlib installation fails
```powershell
# Ensure you're using Python 3.11
python --version

# Recreate virtual environment
deactivate
rmdir /s venv311
py -3.11 -m venv venv311
.\venv311\Scripts\Activate.ps1
pip install -r requirements.txt
```

### Camera not working
```powershell
# Test camera
python -c "import cv2; cap = cv2.VideoCapture(0); print('OK' if cap.isOpened() else 'FAIL')"

# Try different camera index in backend/config.py
CAMERA_INDEX = 1  # or 2, 3, etc.
```

### Port already in use
```powershell
# Find process using port 8000
netstat -ano | findstr :8000

# Kill process (replace <PID> with actual PID)
taskkill /PID <PID> /F
```

### Face not recognized
- Ensure good lighting
- Face the camera directly
- Upload clear, front-facing photo during enrollment
- Adjust tolerance in `backend/config.py` (increase to 0.60 for looser matching)

## Performance Tips

1. **Faster Detection**: Use HOG model (default) instead of CNN
2. **Lower Resolution**: Reduce CAMERA_WIDTH/HEIGHT in config
3. **Frame Skipping**: Set FRAME_SKIP > 0 to process every Nth frame
4. **Database**: Use PostgreSQL for production instead of SQLite

## Security Notes

- Face encodings are stored as binary (not reversible to images)
- Restrict CORS origins in production (`backend/config.py`)
- Validate file uploads (only images allowed)
- Use environment variables for sensitive config

## License

MIT License - Feel free to use for educational or commercial purposes.

## Support

For issues or questions:
1. Check the Troubleshooting section above
2. Review API docs at http://localhost:8000/docs
3. Check browser console for frontend errors
4. Check terminal logs for backend errors

## Future Enhancements

- [ ] WebSocket for real-time updates (no polling)
- [ ] Multi-camera support
- [ ] PostgreSQL database
- [ ] Redis caching for face encodings
- [ ] Export attendance to CSV/Excel
- [ ] Email notifications
- [ ] Mobile app
- [ ] Cloud deployment guide
