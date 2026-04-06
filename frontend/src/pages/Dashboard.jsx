import { useState, useEffect } from "react";
import axios from "axios";
import LiveFeed from "../components/LiveFeed";
import MetricCard from "../components/MetricCard";
import AttendanceLog from "../components/AttendanceLog";
import ScheduleBanner from "../components/ScheduleBanner";

export default function Dashboard() {
   const [stats, setStats] = useState({
      total_students: 0,
      present_today: 0,
      absent_today: 0,
      late_today: 0,
      total_records: 0,
   });

   useEffect(() => {
      const fetchStats = async () => {
         const { data } = await axios.get("/api/attendance/stats");
         setStats(data);
      };
      fetchStats();
      const interval = setInterval(fetchStats, 5000);
      return () => clearInterval(interval);
   }, []);

   return (
      <div className="p-6">
         <div className="flex items-center justify-between mb-6">
            <h1 className="text-3xl font-bold text-gray-800">Dashboard</h1>
            <span className="text-sm text-gray-400">
               Auto-refreshes every 5s
            </span>
         </div>

         {/* Schedule Info Banner */}
         <ScheduleBanner />

         {/* Metric Cards */}
         <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            <MetricCard
               title="Total Students"
               value={stats.total_students}
               icon="👥"
               color="blue"
            />
            <MetricCard
               title="Present Today"
               value={stats.present_today}
               icon="✅"
               color="green"
            />
            <MetricCard
               title="Late Today"
               value={stats.late_today}
               icon="⏰"
               color="yellow"
            />
            <MetricCard
               title="Absent Today"
               value={stats.absent_today}
               icon="❌"
               color="red"
            />
         </div>

         {/* Live Feed + Recent Log */}
         <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <LiveFeed />
            <AttendanceLog />
         </div>
      </div>
   );
}
