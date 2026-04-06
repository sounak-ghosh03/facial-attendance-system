from sqlalchemy import Column, Integer, String, DateTime, ForeignKey, LargeBinary, Boolean, Float, Enum
from sqlalchemy.orm import declarative_base, relationship
from datetime import datetime

Base = declarative_base()

class Student(Base):
    __tablename__ = "students"
    id = Column(String, primary_key=True)
    name = Column(String, nullable=False)
    dept = Column(String)
    encoding = Column(LargeBinary)
    photo_path = Column(String)
    created_at = Column(DateTime, default=datetime.utcnow)

    attendance_logs = relationship("AttendanceLog", back_populates="student")


class AttendanceLog(Base):
    __tablename__ = "attendance_log"
    id = Column(Integer, primary_key=True, autoincrement=True)
    student_id = Column(String, ForeignKey("students.id"), nullable=True)
    timestamp = Column(DateTime, default=datetime.utcnow)
    confidence = Column(Float)
    is_unknown = Column(Boolean, default=False)
    session_id = Column(String)

    attendance_status = Column(
        Enum("present", "late", "absent", name="attendance_status_enum"),
        default="absent"
    )

    student = relationship("Student", back_populates="attendance_logs")