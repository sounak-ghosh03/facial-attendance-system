from datetime import datetime, timedelta
from db.models import AttendanceLog, Student

class AttendanceService:
    @staticmethod
    def log_attendance(db, student_id, confidence, session_id="default"):
        """Log attendance with deduplication (1 hour window)."""
        last = db.query(AttendanceLog).filter(
            AttendanceLog.student_id == student_id,
            AttendanceLog.timestamp > datetime.utcnow() - timedelta(hours=1)
        ).first()
        
        if last:
            return None
        
        record = AttendanceLog(
            student_id=student_id,
            confidence=confidence,
            is_unknown=False,
            session_id=session_id
        )
        db.add(record)
        db.commit()
        db.refresh(record)
        return record
    
    @staticmethod
    def log_unknown(db, session_id="default"):
        """Log unknown face detection."""
        record = AttendanceLog(
            student_id=None,
            confidence=0.0,
            is_unknown=True,
            session_id=session_id
        )
        db.add(record)
        db.commit()
        return record
    
    @staticmethod
    def get_today_attendance(db):
        today = datetime.utcnow().replace(hour=0, minute=0, second=0)
        return db.query(AttendanceLog).filter(
            AttendanceLog.timestamp >= today,
            AttendanceLog.is_unknown == False
        ).all()
