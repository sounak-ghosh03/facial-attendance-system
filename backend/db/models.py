from sqlalchemy import Column, Integer, String, DateTime, ForeignKey, LargeBinary, Boolean, Float
from sqlalchemy.ext.declarative import declarative_base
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

class AttendanceLog(Base):
    __tablename__ = "attendance_log"
    id = Column(Integer, primary_key=True, autoincrement=True)
    student_id = Column(String, ForeignKey("students.id"), nullable=True)
    timestamp = Column(DateTime, default=datetime.utcnow)
    confidence = Column(Float)
    is_unknown = Column(Boolean, default=False)
    session_id = Column(String)
