import { useState, useEffect } from "react";
import axios from "axios";
import LiveFeed from "../components/LiveFeed";
import MetricCard from "../components/MetricCard";
import AttendanceLog from "../components/AttendanceLog";

export default function Dashboard() {
   const [stats, setStats] = useState({
      total_students: 0,
      present_today: 0,
      absent_today: 0,
      total_records: 0,
   });

   useEffect(() => {
      const fetch = async () => {
         const { data } = await axios.get("/api/attendance/stats");
         setStats(data);
      };
      fetch();
      const interval = setInterval(fetch, 5000);
      return () => clearInterval(interval);
   }, []);

   return (
      <div className="p-6">
         <h1 className="text-3xl font-bold mb-6">Dashboard</h1>
         <div className="grid grid-cols-4 gap-4 mb-6">
            <MetricCard
               title="Total Students"
               value={stats.total_students}
               icon="👥"
            />
            <MetricCard
               title="Present Today"
               value={stats.present_today}
               icon="✅"
            />
            <MetricCard
               title="Absent Today"
               value={stats.absent_today}
               icon="❌"
            />
            <MetricCard
               title="Total Records"
               value={stats.total_records}
               icon="📊"
            />
         </div>
         <div className="grid grid-cols-2 gap-6">
            <LiveFeed />
            <AttendanceLog />
         </div>
      </div>
   );
}
