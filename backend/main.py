from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from db.database import init_db
from routes import camera, students, attendance

app = FastAPI(title="Face Attendance System")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(camera.router, prefix="/api/camera", tags=["camera"])
app.include_router(students.router, prefix="/api/students", tags=["students"])
app.include_router(attendance.router,
                   prefix="/api/attendance", tags=["attendance"])


@app.on_event("startup")
def startup():
    init_db()


@app.get("/")
def root():
    return {"status": "Face Attendance System Running"}


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
