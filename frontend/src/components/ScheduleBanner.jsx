import { useState, useEffect } from "react";
import axios from "axios";

export default function ScheduleBanner() {
   const [config, setConfig] = useState(null);
   const [currentStatus, setCurrentStatus] = useState("");

   useEffect(() => {
      axios.get("/api/attendance/schedule-config").then(({ data }) => {
         setConfig(data);
         computeStatus(data);
      });
   }, []);

   const computeStatus = (cfg) => {
      const now = new Date();
      const [lh, lm] = cfg.late_cutoff.split(":").map(Number);
      const [ah, am] = cfg.absent_cutoff.split(":").map(Number);
      const lateTime = new Date(now);
      lateTime.setHours(lh, lm, 0, 0);
      const absentTime = new Date(now);
      absentTime.setHours(ah, am, 0, 0);

      if (now >= absentTime) setCurrentStatus("absent");
      else if (now >= lateTime) setCurrentStatus("late");
      else setCurrentStatus("present");
   };

   if (!config) return null;

   const statusStyles = {
      present: "bg-green-50 border-green-200 text-green-800",
      late: "bg-yellow-50 border-yellow-200 text-yellow-800",
      absent: "bg-red-50 border-red-200 text-red-800",
   };

   const statusLabel = {
      present: "✅ On-Time Window",
      late: "⏰ Late Window",
      absent: "🔒 Session Closed",
   };

   return (
      <div
         className={`border rounded-lg px-5 py-3 mb-5 flex flex-wrap items-center gap-6 text-sm font-medium ${statusStyles[currentStatus]}`}
      >
         <span className="font-bold text-base">
            {statusLabel[currentStatus]}
         </span>
         <span>
            🕘 Class Start: <strong>{config.start_time}</strong>
         </span>
         <span>
            ⏰ Late After: <strong>{config.late_cutoff}</strong>
         </span>
         <span>
            🔒 No Entry After: <strong>{config.absent_cutoff}</strong>
         </span>
      </div>
   );
}
