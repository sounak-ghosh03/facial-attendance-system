from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func
from datetime import datetime, timedelta
from db.database import get_db
from db.models import AttendanceLog, Student

router = APIRouter()


@router.get("/today")
def get_today_attendance(db: Session = Depends(get_db)):
    today = datetime.utcnow().replace(hour=0, minute=0, second=0)
    records = db.query(AttendanceLog, Student).join(Student).filter(
        AttendanceLog.timestamp >= today,
        AttendanceLog.is_unknown == False
    ).all()
    return [{
        "id": a.id,
        "name": s.name,
        "student_id": s.id,
        "dept": s.dept,
        "timestamp": a.timestamp.isoformat(),
        "confidence": int(a.confidence * 100)
    } for a, s in records]


@router.get("/stats")
def get_stats(db: Session = Depends(get_db)):
    total_students = db.query(Student).count()
    today = datetime.utcnow().replace(hour=0, minute=0, second=0)
    present_today = db.query(AttendanceLog.student_id).filter(
        AttendanceLog.timestamp >= today,
        AttendanceLog.is_unknown == False
    ).distinct().count()
    total_records = db.query(AttendanceLog).filter(
        AttendanceLog.is_unknown == False).count()

    return {
        "total_students": total_students,
        "present_today": present_today,
        "absent_today": total_students - present_today,
        "total_records": total_records
    }


@router.get("/recent")
def get_recent(db: Session = Depends(get_db)):
    records = db.query(AttendanceLog, Student).join(Student).filter(
        AttendanceLog.is_unknown == False
    ).order_by(AttendanceLog.timestamp.desc()).limit(10).all()
    return [{
        "name": s.name,
        "timestamp": a.timestamp.isoformat(),
        "confidence": int(a.confidence * 100)
    } for a, s in records]
