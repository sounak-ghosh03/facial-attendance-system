from fastapi import APIRouter, Depends
from fastapi.responses import StreamingResponse
from sqlalchemy.orm import Session
import cv2
from db.database import get_db
from services.face_engine import FaceEngine
from services.attendance import AttendanceService
from db.models import Student

router = APIRouter()
camera = None
face_engine = FaceEngine(tolerance=0.55)

def get_camera():
    global camera
    if camera is None:
        camera = cv2.VideoCapture(0)
    return camera

def generate_frames(db: Session):
    cam = get_camera()
    face_engine.load_known_faces(db)
    
    while True:
        success, frame = cam.read()
        if not success:
            break
        
        results = face_engine.identify_faces(frame)
        
        for result in results:
            top, right, bottom, left = result["box"]
            student_id = result["student_id"]
            confidence = result["confidence"]
            
            if student_id:
                student = db.query(Student).filter(Student.id == student_id).first()
                AttendanceService.log_attendance(db, student_id, confidence)
                cv2.rectangle(frame, (left, top), (right, bottom), (0, 255, 0), 2)
                cv2.putText(frame, f"{student.name} {int(confidence*100)}%", (left, top - 10), 
                           cv2.FONT_HERSHEY_SIMPLEX, 0.5, (0, 255, 0), 2)
            else:
                cv2.rectangle(frame, (left, top), (right, bottom), (0, 0, 255), 2)
                cv2.putText(frame, "Unknown", (left, top - 10), 
                           cv2.FONT_HERSHEY_SIMPLEX, 0.5, (0, 0, 255), 2)
        
        _, buffer = cv2.imencode('.jpg', frame)
        yield (b'--frame\r\nContent-Type: image/jpeg\r\n\r\n' + buffer.tobytes() + b'\r\n')

@router.get("/stream")
def video_feed(db: Session = Depends(get_db)):
    return StreamingResponse(generate_frames(db), media_type="multipart/x-mixed-replace; boundary=frame")
