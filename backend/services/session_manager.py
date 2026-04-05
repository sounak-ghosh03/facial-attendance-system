from datetime import datetime
from typing import Optional

class SessionManager:
    """Manages class session IDs for attendance tracking."""
    
    def __init__(self):
        self.current_session: Optional[str] = None
    
    def get_current_session(self) -> str:
        """Returns current session ID (date-based by default)."""
        if self.current_session:
            return self.current_session
        return datetime.utcnow().strftime("%Y-%m-%d")
    
    def set_session(self, session_id: str):
        """Manually set a session ID (e.g., 'CS101-Lecture-1')."""
        self.current_session = session_id
    
    def reset_session(self):
        """Reset to default date-based session."""
        self.current_session = None

# Global instance
session_manager = SessionManager()
