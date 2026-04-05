import { useState, useEffect } from "react";
import axios from "axios";

export default function AttendanceLog() {
   const [logs, setLogs] = useState([]);

   useEffect(() => {
      const fetch = async () => {
         const { data } = await axios.get("/api/attendance/recent");
         setLogs(data);
      };
      fetch();
      const interval = setInterval(fetch, 3000);
      return () => clearInterval(interval);
   }, []);

   return (
      <div className="bg-white rounded-lg shadow p-4">
         <h2 className="text-xl font-bold mb-4">Recent Attendance</h2>
         <div className="space-y-2">
            {logs.map((log, i) => (
               <div
                  key={i}
                  className="flex justify-between items-center border-b pb-2"
               >
                  <span className="font-medium">{log.name}</span>
                  <div className="text-sm text-gray-500">
                     <span className="mr-2">{log.confidence}%</span>
                     <span>{new Date(log.timestamp).toLocaleTimeString()}</span>
                  </div>
               </div>
            ))}
         </div>
      </div>
   );
}
