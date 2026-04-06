import { useState, useEffect } from "react";
import axios from "axios";

const statusBadge = {
   present: "bg-green-100 text-green-700 border border-green-200",
   late: "bg-yellow-100 text-yellow-700 border border-yellow-200",
   absent: "bg-red-100 text-red-700 border border-red-200",
};

export default function Reports() {
   const [attendance, setAttendance] = useState([]);
   const [departments, setDepartments] = useState([]);
   const [loading, setLoading] = useState(false);
   const [exporting, setExporting] = useState("");

   // Filter state
   const [dateFrom, setDateFrom] = useState("");
   const [dateTo, setDateTo] = useState("");
   const [dept, setDept] = useState("");

   // Load departments for dropdown
   useEffect(() => {
      axios
         .get("/api/attendance/departments")
         .then(({ data }) => setDepartments(data));
      fetchFiltered(); // initial load
   }, []);

   const fetchFiltered = async () => {
      setLoading(true);
      try {
         const params = {};
         if (dateFrom) params.date_from = dateFrom;
         if (dateTo) params.date_to = dateTo;
         if (dept) params.dept = dept;
         const { data } = await axios.get("/api/attendance/filtered", {
            params,
         });
         setAttendance(data);
      } finally {
         setLoading(false);
      }
   };

   const buildParams = () => {
      const p = new URLSearchParams();
      if (dateFrom) p.append("date_from", dateFrom);
      if (dateTo) p.append("date_to", dateTo);
      if (dept) p.append("dept", dept);
      return p.toString();
   };

   const handleExport = (format) => {
      setExporting(format);
      const qs = buildParams();
      const url = `/api/attendance/export/${format}${qs ? "?" + qs : ""}`;
      const link = document.createElement("a");
      link.href = url;
      link.click();
      setTimeout(() => setExporting(""), 2000);
   };

   const handleReset = () => {
      setDateFrom("");
      setDateTo("");
      setDept("");
      setTimeout(fetchFiltered, 0);
   };

   // Summary counts
   const presentCount = attendance.filter(
      (a) => (a.status || "present") === "present",
   ).length;
   const lateCount = attendance.filter((a) => a.status === "late").length;
   const absentCount = attendance.filter((a) => a.status === "absent").length;

   return (
      <div className="p-6">
         <div className="flex items-center justify-between mb-6">
            <h1 className="text-3xl font-bold text-gray-800">
               Attendance Reports
            </h1>
         </div>

         {/* ── Filter Bar ── */}
         <div className="bg-white rounded-xl shadow p-4 mb-5">
            <div className="flex flex-wrap gap-4 items-end">
               <div>
                  <label className="block text-xs font-semibold text-gray-500 mb-1">
                     From Date
                  </label>
                  <input
                     type="date"
                     value={dateFrom}
                     onChange={(e) => setDateFrom(e.target.value)}
                     className="border rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  />
               </div>
               <div>
                  <label className="block text-xs font-semibold text-gray-500 mb-1">
                     To Date
                  </label>
                  <input
                     type="date"
                     value={dateTo}
                     onChange={(e) => setDateTo(e.target.value)}
                     className="border rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  />
               </div>
               <div>
                  <label className="block text-xs font-semibold text-gray-500 mb-1">
                     Department
                  </label>
                  <select
                     value={dept}
                     onChange={(e) => setDept(e.target.value)}
                     className="border rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  >
                     <option value="">All Departments</option>
                     {departments.map((d) => (
                        <option key={d} value={d}>
                           {d}
                        </option>
                     ))}
                  </select>
               </div>
               <button
                  onClick={fetchFiltered}
                  className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-blue-700 transition"
               >
                  🔍 Apply Filter
               </button>
               <button
                  onClick={handleReset}
                  className="bg-gray-100 text-gray-600 px-4 py-2 rounded-lg text-sm font-semibold hover:bg-gray-200 transition"
               >
                  ✕ Reset
               </button>
            </div>
         </div>

         {/* ── Summary Badges ── */}
         <div className="flex gap-3 mb-4 flex-wrap">
            <div className="bg-gray-50 border rounded-lg px-4 py-2 text-sm font-medium text-gray-600">
               Total: <strong>{attendance.length}</strong>
            </div>
            <div className="bg-green-50 border border-green-200 rounded-lg px-4 py-2 text-sm font-medium text-green-700">
               ✅ Present: <strong>{presentCount}</strong>
            </div>
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg px-4 py-2 text-sm font-medium text-yellow-700">
               ⏰ Late: <strong>{lateCount}</strong>
            </div>
            <div className="bg-red-50 border border-red-200 rounded-lg px-4 py-2 text-sm font-medium text-red-700">
               ❌ Absent: <strong>{absentCount}</strong>
            </div>

            {/* Export Buttons — pushed right */}
            <div className="ml-auto flex gap-2 flex-wrap">
               <button
                  onClick={() => handleExport("csv")}
                  disabled={exporting === "csv"}
                  className="flex items-center gap-1.5 bg-green-600 text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-green-700 disabled:opacity-60 transition"
               >
                  {exporting === "csv" ? "⏳" : "📄"} Export CSV
               </button>
               <button
                  onClick={() => handleExport("excel")}
                  disabled={exporting === "excel"}
                  className="flex items-center gap-1.5 bg-emerald-700 text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-emerald-800 disabled:opacity-60 transition"
               >
                  {exporting === "excel" ? "⏳" : "📊"} Export Excel
               </button>
               <button
                  onClick={() => handleExport("pdf")}
                  disabled={exporting === "pdf"}
                  className="flex items-center gap-1.5 bg-red-600 text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-red-700 disabled:opacity-60 transition"
               >
                  {exporting === "pdf" ? "⏳" : "📑"} Export PDF
               </button>
            </div>
         </div>

         {/* ── Table ── */}
         <div className="bg-white rounded-xl shadow overflow-hidden">
            {loading ? (
               <div className="text-center py-16 text-gray-400 animate-pulse">
                  Loading records…
               </div>
            ) : attendance.length === 0 ? (
               <div className="text-center py-16 text-gray-400">
                  No records found for selected filters.
               </div>
            ) : (
               <table className="w-full text-sm">
                  <thead className="bg-gray-50 text-gray-500 text-xs uppercase tracking-wide">
                     <tr>
                        <th className="px-6 py-3 text-left">Name</th>
                        <th className="px-6 py-3 text-left">Student ID</th>
                        <th className="px-6 py-3 text-left">Department</th>
                        <th className="px-6 py-3 text-left">Date</th>
                        <th className="px-6 py-3 text-left">Time</th>
                        <th className="px-6 py-3 text-center">Confidence</th>
                        <th className="px-6 py-3 text-center">Status</th>
                     </tr>
                  </thead>
                  <tbody>
                     {attendance.map((a) => {
                        const ts = new Date(a.timestamp);
                        const status = a.status || "present";
                        return (
                           <tr
                              key={a.id}
                              className="border-t hover:bg-gray-50 transition-colors"
                           >
                              <td className="px-6 py-3 font-medium text-gray-800">
                                 {a.name}
                              </td>
                              <td className="px-6 py-3 text-gray-500">
                                 {a.student_id}
                              </td>
                              <td className="px-6 py-3 text-gray-500">
                                 {a.dept || "-"}
                              </td>
                              <td className="px-6 py-3 text-gray-600">
                                 {ts.toLocaleDateString()}
                              </td>
                              <td className="px-6 py-3 text-gray-600">
                                 {ts.toLocaleTimeString(undefined, {
                                    hour: "2-digit",
                                    minute: "2-digit",
                                    second: "2-digit",
                                 })}
                              </td>
                              <td className="px-6 py-3 text-center text-gray-600">
                                 {a.confidence}%
                              </td>
                              <td className="px-6 py-3 text-center">
                                 <span
                                    className={`text-xs font-semibold px-2.5 py-1 rounded-full ${statusBadge[status] || statusBadge.present}`}
                                 >
                                    {status.toUpperCase()}
                                 </span>
                              </td>
                           </tr>
                        );
                     })}
                  </tbody>
               </table>
            )}
         </div>
      </div>
   );
}
