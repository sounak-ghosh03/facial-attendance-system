"""
Configuration settings for Face Attendance System.
Modify these values to tune system behavior.
"""

# Face Recognition Settings
FACE_RECOGNITION_TOLERANCE = 0.55  # Lower = stricter (0.4-0.6 recommended)
# "hog" (faster) or "cnn" (more accurate, needs GPU)
FACE_DETECTION_MODEL = "hog"

# Attendance Settings
ATTENDANCE_DEDUP_HOURS = 1         # Hours before same student can be logged again
SESSION_ID_FORMAT = "%Y-%m-%d"     # Default session ID format (date-based)

# Smart Attendance - Late Entry Detection
ATTENDANCE_START_TIME = "09:00"    # Class start time (HH:MM, 24hr)
ATTENDANCE_LATE_CUTOFF = "10:15"   # After this = Late (HH:MM, 24hr)
ATTENDANCE_ABSENT_CUTOFF = "11:00" # After this = Absent (no entry counted)

# Camera Settings
CAMERA_INDEX = 0                   # 0 = default camera, 1 = external camera
CAMERA_WIDTH = 640                 # Frame width (lower = faster)
CAMERA_HEIGHT = 480                # Frame height

# Database Settings
# Change to PostgreSQL for production
DATABASE_URL = "sqlite:///./attendance.db"

# API Settings
API_HOST = "0.0.0.0"
API_PORT = 8000
CORS_ORIGINS = ["*"]               # Restrict in production

# File Storage
KNOWN_FACES_DIR = "backend/data/known_faces"

# Performance Settings
FACE_ENCODING_CACHE_SIZE = 100     # Max students to cache in memory
FRAME_SKIP = 0                     # Process every Nth frame (0 = all frames)
