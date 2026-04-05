# System Architecture

## High-Level Overview

```
┌─────────────┐         ┌─────────────┐         ┌─────────────┐
│   Browser   │ ◄─────► │   FastAPI   │ ◄─────► │   SQLite    │
│  (React)    │  HTTP   │  (Backend)  │   ORM   │  Database   │
└─────────────┘         └─────────────┘         └─────────────┘
       │                       │
       │                       │
       ▼                       ▼
  MJPEG Stream            OpenCV Camera
  (Live Feed)             (Face Detection)
```

## Data Flow

### 1. Student Enrollment

```
User Upload Photo
       ↓
Frontend (Students.jsx)
       ↓
POST /api/students/
       ↓
FaceEngine.register_face()
       ↓
Detect Face → Extract Encoding
       ↓
Store in Database (pickled binary)
       ↓
Save Photo to disk
```

### 2. Face Recognition

```
Camera Frame
       ↓
FaceEngine.identify_faces()
       ↓
Detect Faces (Haar Cascade)
       ↓
Extract Encodings
       ↓
Compare with Known Faces (Cosine Similarity)
       ↓
Match if Confidence > 85%
       ↓
AttendanceService.log_attendance()
       ↓
Check Deduplication (1 hour)
       ↓
Save to Database
```

### 3. Live Streaming

```
Camera.read()
       ↓
Detect & Recognize Faces
       ↓
Draw Boxes & Labels
       ↓
Encode as JPEG
       ↓
Stream as MJPEG
       ↓
Display in Browser
```

## Component Architecture

### Backend Components

```
main.py (FastAPI App)
    │
    ├── routes/
    │   ├── camera.py      → Video streaming
    │   ├── students.py    → Student CRUD
    │   └── attendance.py  → Attendance logs
    │
    ├── services/
    │   ├── face_engine.py      → Face detection/recognition
    │   ├── attendance.py       → Attendance logic
    │   └── session_manager.py  → Session management
    │
    └── db/
        ├── models.py      → SQLAlchemy models
        └── database.py    → DB connection
```

### Frontend Components

```
App.jsx (Router)
    │
    ├── Dashboard.jsx
    │   ├── LiveFeed.jsx       → Camera stream
    │   ├── MetricCard.jsx     → Statistics
    │   └── AttendanceLog.jsx  → Recent logs
    │
    ├── Students.jsx
    │   └── Student Form + List
    │
    └── Reports.jsx
        └── Attendance Table
```

## Database Schema

```
┌─────────────────────┐         ┌─────────────────────┐
│      Student        │         │   AttendanceLog     │
├─────────────────────┤         ├─────────────────────┤
│ id (PK)             │◄────────│ student_id (FK)     │
│ name                │         │ timestamp           │
│ dept                │         │ confidence          │
│ encoding (BLOB)     │         │ is_unknown          │
│ photo_path          │         │ session_id          │
│ created_at          │         └─────────────────────┘
└─────────────────────┘
```

## API Endpoints

```
Camera
├── GET /api/camera/stream
│   └── Returns: MJPEG stream

Students
├── POST /api/students/
│   ├── Input: FormData (id, name, dept, image)
│   └── Returns: Student object
├── GET /api/students/
│   └── Returns: List of students
└── DELETE /api/students/{id}
    └── Returns: Success status

Attendance
├── GET /api/attendance/today
│   └── Returns: Today's attendance records
├── GET /api/attendance/recent
│   └── Returns: Last 10 logs
└── GET /api/attendance/stats
    └── Returns: Dashboard statistics
```

## Face Recognition Pipeline

```
Input Image (640x480)
       ↓
Grayscale Conversion
       ↓
Haar Cascade Detection
       ↓
Face ROI Extraction
       ↓
Resize to 128x128
       ↓
Flatten to 16,384 vector
       ↓
Normalize (L2 norm)
       ↓
Compare with Known Encodings
       ↓
Cosine Similarity Score
       ↓
Threshold Check (>0.85)
       ↓
Return Match or Unknown
```

## Configuration Flow

```
config.py
    │
    ├── FACE_RECOGNITION_TOLERANCE → FaceEngine
    ├── ATTENDANCE_DEDUP_HOURS     → AttendanceService
    ├── CAMERA_INDEX               → Camera
    ├── CAMERA_WIDTH/HEIGHT        → Camera
    └── DATABASE_URL               → Database
```

## Security Layers

```
1. CORS Middleware
   └── Restricts API access

2. File Upload Validation
   └── Only images allowed

3. SQL Injection Prevention
   └── SQLAlchemy ORM

4. Face Encoding Storage
   └── Binary format (not reversible)

5. Environment Variables
   └── Sensitive config in .env
```

## Performance Optimizations

```
1. In-Memory Cache
   └── Face encodings loaded at startup

2. HOG Detection
   └── Faster than CNN (CPU-friendly)

3. MJPEG Streaming
   └── Browser-native format

4. Database Indexing
   └── Fast queries on student_id

5. Deduplication
   └── Prevents redundant DB writes
```

## Deployment Architecture (Production)

```
┌─────────────┐
│   Nginx     │ (Reverse Proxy)
└──────┬──────┘
       │
       ├─────► Frontend (Static Files)
       │
       └─────► Backend (Gunicorn + Uvicorn)
                    │
                    ├─────► PostgreSQL
                    │
                    └─────► Redis (Cache)
```

## Technology Stack

```
Backend
├── FastAPI (Web Framework)
├── SQLAlchemy (ORM)
├── OpenCV (Computer Vision)
├── NumPy (Numerical Computing)
└── Uvicorn (ASGI Server)

Frontend
├── React 18 (UI Library)
├── Vite (Build Tool)
├── Tailwind CSS (Styling)
├── React Router (Routing)
└── Axios (HTTP Client)

Database
└── SQLite (Development)
    └── PostgreSQL (Production)
```

## File Storage

```
backend/data/known_faces/
    ├── CSB001.jpg
    ├── CSB002.jpg
    └── ...

Database (attendance.db)
    ├── students table
    │   └── encoding (pickled binary)
    └── attendance_log table
```

## Real-Time Updates

```
Current (Polling)
Frontend ──┐
           │ Every 3-5 seconds
           ▼
       Backend API

Future (WebSocket)
Frontend ◄──► WebSocket ◄──► Backend
           Real-time push
```

## Error Handling

```
Frontend
    ├── Try-Catch blocks
    ├── Error messages
    └── Loading states

Backend
    ├── HTTP exceptions
    ├── Validation errors
    └── Database errors

Camera
    ├── Device not found
    ├── Permission denied
    └── Frame read errors
```

## Scalability Considerations

```
Current (Single Camera)
└── ~30 FPS, 100 students, SQLite

Production (Multi-Camera)
├── Load Balancer
├── Multiple Backend Instances
├── PostgreSQL with Replication
├── Redis for Caching
└── CDN for Static Files
```
