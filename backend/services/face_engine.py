import cv2
import numpy as np
import pickle
from pathlib import Path

class FaceEngine:
    def __init__(self, tolerance=0.55):
        self.tolerance = tolerance
        self.known_encodings = []
        self.known_ids = []
        # Fallback to pure OpenCV to avoid dlib python 3.14 compilation errors
        self.face_cascade = cv2.CascadeClassifier(cv2.data.haarcascades + 'haarcascade_frontalface_default.xml')
    
    def load_known_faces(self, db_session):
        """Load all face embeddings from DB into memory."""
        from db.models import Student
        students = db_session.query(Student).filter(Student.encoding != None).all()
        self.known_encodings = [pickle.loads(s.encoding) for s in students]
        self.known_ids = [s.id for s in students]
    
    def register_face(self, image_path: str):
        """Encode a face from image. Returns pickled 128x128 grayscale vector."""
        img = cv2.imread(image_path)
        if img is None:
            return None
        gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
        faces = self.face_cascade.detectMultiScale(gray, 1.1, 4)
        if len(faces) == 0:
            return None
        
        # Take the largest face
        x, y, w, h = sorted(faces, key=lambda f: f[2]*f[3], reverse=True)[0]
        face_roi = gray[y:y+h, x:x+w]
        face_resized = cv2.resize(face_roi, (128, 128))
        
        # Flatten and normalize
        encoding = face_resized.flatten().astype(np.float32)
        norm = np.linalg.norm(encoding)
        if norm > 0:
            encoding /= norm
            
        return pickle.dumps(encoding)
    
    def identify_faces(self, frame: np.ndarray):
        """
        Returns list of {box, student_id, confidence} for each face.
        """
        gray = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)
        faces = self.face_cascade.detectMultiScale(gray, 1.1, 4)
        results = []
        
        for (x, y, w, h) in faces:
            # face_recognition returned (top, right, bottom, left)
            location = (y, x+w, y+h, x)
            
            if not self.known_encodings:
                results.append({"box": location, "student_id": None, "confidence": 0})
                continue
                
            face_roi = gray[y:y+h, x:x+w]
            face_resized = cv2.resize(face_roi, (128, 128))
            encoding = face_resized.flatten().astype(np.float32)
            norm = np.linalg.norm(encoding)
            if norm > 0:
                encoding /= norm
            
            # Find best match
            similarities = [np.dot(encoding, known) for known in self.known_encodings]
            best_idx = np.argmax(similarities)
            confidence = float(similarities[best_idx])
            
            # Using 0.85 as cutoff for this dummy method
            if confidence > 0.85:
                results.append({
                    "box": location,
                    "student_id": self.known_ids[best_idx],
                    "confidence": round(confidence, 3)
                })
            else:
                results.append({"box": location, "student_id": None, "confidence": 0})
                
        return results
