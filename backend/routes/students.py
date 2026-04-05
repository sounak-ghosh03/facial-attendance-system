from fastapi import APIRouter, Depends, UploadFile, File, Form
from sqlalchemy.orm import Session
from db.database import get_db
from db.models import Student
from services.face_engine import FaceEngine
import shutil
from pathlib import Path

router = APIRouter()
face_engine = FaceEngine()

@router.post("/")
async def add_student(
    student_id: str = Form(...),
    name: str = Form(...),
    dept: str = Form(None),
    image: UploadFile = File(...),
    db: Session = Depends(get_db)
):
    path = Path(f"data/known_faces/{student_id}.jpg")
    path.parent.mkdir(parents=True, exist_ok=True)
    
    with path.open("wb") as buffer:
        shutil.copyfileobj(image.file, buffer)
    
    encoding = face_engine.register_face(str(path))
    if encoding is None:
        return {"error": "No face detected"}
    
    student = Student(
        id=student_id,
        name=name,
        dept=dept,
        encoding=encoding,
        photo_path=str(path)
    )
    db.add(student)
    db.commit()
    return {"id": student.id, "name": name, "dept": dept}

@router.get("/")
def get_students(db: Session = Depends(get_db)):
    students = db.query(Student).all()
    return [{"id": s.id, "name": s.name, "dept": s.dept} for s in students]

@router.delete("/{student_id}")
def delete_student(student_id: str, db: Session = Depends(get_db)):
    student = db.query(Student).filter(Student.id == student_id).first()
    if student:
        db.delete(student)
        db.commit()
    return {"deleted": True}
