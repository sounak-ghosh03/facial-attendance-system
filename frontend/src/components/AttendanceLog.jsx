import { useState, useEffect } from "react";
import axios from "axios";

const statusBadge = {
   present: "bg-green-100 text-green-700",
   late: "bg-yellow-100 text-yellow-700",
   absent: "bg-red-100 text-red-700",
};

export default function AttendanceLog() {
   const [logs, setLogs] = useState([]);

   useEffect(() => {
      const fetchLogs = async () => {
         const { data } = await axios.get("/api/attendance/recent");
         setLogs(data);
      };
      fetchLogs();
      const interval = setInterval(fetchLogs, 3000);
      return () => clearInterval(interval);
   }, []);

   return (
      <div className="bg-white rounded-xl shadow p-5">
         <h2 className="text-lg font-bold mb-4 text-gray-800">
            Recent Attendance
         </h2>
         <div className="space-y-2">
            {logs.length === 0 && (
               <p className="text-gray-400 text-sm text-center py-4">
                  No recent logs
               </p>
            )}
            {logs.map((log, i) => (
               <div
                  key={i}
                  className="flex justify-between items-center border-b pb-2 last:border-0"
               >
                  <div>
                     <span className="font-medium text-gray-800">
                        {log.name}
                     </span>
                     <span
                        className={`ml-2 text-xs px-2 py-0.5 rounded-full font-semibold ${statusBadge[log.status] || statusBadge.present}`}
                     >
                        {(log.status || "present").toUpperCase()}
                     </span>
                  </div>
                  <div className="text-sm text-gray-500 text-right">
                     <div>{log.confidence}%</div>
                     <div>{new Date(log.timestamp).toLocaleTimeString()}</div>
                  </div>
               </div>
            ))}
         </div>
      </div>
   );
}
