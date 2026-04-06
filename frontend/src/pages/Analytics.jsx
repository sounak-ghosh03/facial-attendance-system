import { useState, useEffect } from "react";
import axios from "axios";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  LineChart, Line, ResponsiveContainer, Cell, PieChart, Pie
} from "recharts";

// ── Heatmap Cell ──────────────────────────────────────────────────
function HeatCell({ count, max }) {
  const intensity = max > 0 ? count / max : 0;
  const getBg = () => {
    if (count === 0) return "#F3F4F6";
    if (intensity < 0.25) return "#BFDBFE";
    if (intensity < 0.5) return "#60A5FA";
    if (intensity < 0.75) return "#2563EB";
    return "#1E3A5F";
  };
  return (
    <div
      title={`${count} student(s)`}
      className="w-8 h-8 rounded cursor-default transition-transform hover:scale-110"
      style={{ backgroundColor: getBg() }}
    />
  );
}

// ── Status badge ──────────────────────────────────────────────────
function PctBadge({ pct }) {
  const color = pct >= 80 ? "text-green-700 bg-green-100" : pct >= 60 ? "text-yellow-700 bg-yellow-100" : "text-red-700 bg-red-100";
  return (
    <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${color}`}>{pct}%</span>
  );
}

// ── Attendance % Bar inline ───────────────────────────────────────
function PctBar({ pct }) {
  const color = pct >= 80 ? "bg-green-500" : pct >= 60 ? "bg-yellow-400" : "bg-red-400";
  return (
    <div className="w-full bg-gray-100 rounded-full h-2 mt-1">
      <div className={`h-2 rounded-full ${color}`} style={{ width: `${pct}%` }} />
    </div>
  );
}

export default function Analytics() {
  const [perStudent, setPerStudent] = useState([]);
  const [weeklyTrend, setWeeklyTrend] = useState([]);
  const [monthlyTrend, setMonthlyTrend] = useState([]);
  const [heatmap, setHeatmap] = useState([]);
  const [topStudents, setTopStudents] = useState({ most_regular: [], least_regular: [] });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      axios.get("/api/attendance/analytics/per-student"),
      axios.get("/api/attendance/analytics/weekly-trend"),
      axios.get("/api/attendance/analytics/monthly-trend"),
      axios.get("/api/attendance/analytics/heatmap"),
      axios.get("/api/attendance/analytics/top-students"),
    ]).then(([ps, wt, mt, hm, ts]) => {
      setPerStudent(ps.data);
      setWeeklyTrend(wt.data);
      setMonthlyTrend(mt.data);
      setHeatmap(hm.data);
      setTopStudents(ts.data);
      setLoading(false);
    });
  }, []);

  const heatmapMax = Math.max(...heatmap.map((d) => d.count), 1);

  // Group heatmap into 4 weeks of 7 days
  const heatmapWeeks = [0, 1, 2, 3].map((w) =>
    heatmap.filter((d) => d.week_num === w)
  );
  const dayLabels = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  // Pie chart data for attendance status across all per-student records
  const totalPresent = perStudent.reduce((a, s) => a + s.present, 0);
  const totalLate = perStudent.reduce((a, s) => a + s.late, 0);
  const totalOther = perStudent.reduce((a, s) => a + Math.max(s.total_logs - s.present - s.late, 0), 0);
  const pieData = [
    { name: "Present", value: totalPresent, color: "#22C55E" },
    { name: "Late", value: totalLate, color: "#FBBF24" },
    { name: "Other", value: totalOther, color: "#EF4444" },
  ].filter((d) => d.value > 0);

  if (loading) {
    return (
      <div className="p-6 flex items-center justify-center h-64">
        <div className="text-gray-400 text-lg animate-pulse">Loading analytics…</div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-8">
      <h1 className="text-3xl font-bold text-gray-800">Advanced Analytics</h1>

      {/* ── Row 1: Weekly + Monthly Trend ── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Weekly */}
        <div className="bg-white rounded-xl shadow p-5">
          <h2 className="font-bold text-gray-700 mb-4">📅 Weekly Attendance Trend</h2>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={weeklyTrend} barSize={28}>
              <CartesianGrid strokeDasharray="3 3" stroke="#F3F4F6" />
              <XAxis dataKey="label" tick={{ fontSize: 12 }} />
              <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
              <Tooltip />
              <Legend />
              <Bar dataKey="present" name="Present" fill="#3B82F6" radius={[4, 4, 0, 0]} />
              <Bar dataKey="late" name="Late" fill="#FBBF24" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Monthly */}
        <div className="bg-white rounded-xl shadow p-5">
          <h2 className="font-bold text-gray-700 mb-4">📈 Monthly Trend (4 Weeks)</h2>
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={monthlyTrend}>
              <CartesianGrid strokeDasharray="3 3" stroke="#F3F4F6" />
              <XAxis dataKey="label" tick={{ fontSize: 12 }} />
              <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
              <Tooltip />
              <Line
                type="monotone"
                dataKey="present"
                name="Unique Present"
                stroke="#2563EB"
                strokeWidth={2.5}
                dot={{ r: 5 }}
                activeDot={{ r: 7 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* ── Row 2: Heatmap + Pie ── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Heatmap */}
        <div className="bg-white rounded-xl shadow p-5">
          <h2 className="font-bold text-gray-700 mb-4">🗓️ 28-Day Attendance Heatmap</h2>
          <div className="flex gap-3">
            {heatmapWeeks.map((week, wi) => (
              <div key={wi} className="flex flex-col gap-2">
                {week.map((d, di) => (
                  <HeatCell key={di} count={d.count} max={heatmapMax} />
                ))}
              </div>
            ))}
          </div>
          <div className="flex items-center gap-2 mt-4 text-xs text-gray-500">
            <div className="w-4 h-4 rounded" style={{ backgroundColor: "#F3F4F6" }} /> None
            <div className="w-4 h-4 rounded" style={{ backgroundColor: "#BFDBFE" }} /> Low
            <div className="w-4 h-4 rounded" style={{ backgroundColor: "#2563EB" }} /> High
            <div className="w-4 h-4 rounded" style={{ backgroundColor: "#1E3A5F" }} /> Full
          </div>
        </div>

        {/* Pie */}
        <div className="bg-white rounded-xl shadow p-5">
          <h2 className="font-bold text-gray-700 mb-4">🥧 Status Distribution (All Time)</h2>
          {pieData.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie data={pieData} dataKey="value" nameKey="name" cx="50%" cy="50%"
                  outerRadius={80} label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}>
                  {pieData.map((entry, i) => (
                    <Cell key={i} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-gray-400 text-sm text-center py-12">No data yet</p>
          )}
        </div>
      </div>

      {/* ── Row 3: Most / Least Regular ── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl shadow p-5">
          <h2 className="font-bold text-gray-700 mb-4">🏆 Most Regular Students</h2>
          {topStudents.most_regular.length === 0 ? (
            <p className="text-gray-400 text-sm">No data</p>
          ) : (
            <div className="space-y-3">
              {topStudents.most_regular.map((s, i) => (
                <div key={s.student_id} className="flex items-center gap-3">
                  <div className="w-7 h-7 rounded-full bg-blue-100 text-blue-700 font-bold text-sm flex items-center justify-center">
                    {i + 1}
                  </div>
                  <div className="flex-1">
                    <div className="flex justify-between">
                      <span className="font-medium text-gray-800">{s.name}</span>
                      <span className="text-xs text-gray-500">{s.days} days</span>
                    </div>
                    <div className="text-xs text-gray-400">{s.dept}</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white rounded-xl shadow p-5">
          <h2 className="font-bold text-gray-700 mb-4">⚠️ Least Regular Students</h2>
          {topStudents.least_regular.length === 0 ? (
            <p className="text-gray-400 text-sm">No data</p>
          ) : (
            <div className="space-y-3">
              {topStudents.least_regular.map((s, i) => (
                <div key={s.student_id} className="flex items-center gap-3">
                  <div className="w-7 h-7 rounded-full bg-red-100 text-red-600 font-bold text-sm flex items-center justify-center">
                    {i + 1}
                  </div>
                  <div className="flex-1">
                    <div className="flex justify-between">
                      <span className="font-medium text-gray-800">{s.name}</span>
                      <span className="text-xs text-gray-500">{s.days} days</span>
                    </div>
                    <div className="text-xs text-gray-400">{s.dept}</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* ── Row 4: Per-Student Attendance % Table ── */}
      <div className="bg-white rounded-xl shadow p-5">
        <h2 className="font-bold text-gray-700 mb-4">📊 Attendance % Per Student</h2>
        {perStudent.length === 0 ? (
          <p className="text-gray-400 text-sm text-center py-8">No students enrolled yet</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50 text-gray-500 text-xs uppercase tracking-wide">
                  <th className="px-4 py-3 text-left">Student</th>
                  <th className="px-4 py-3 text-left">Dept</th>
                  <th className="px-4 py-3 text-center">Present</th>
                  <th className="px-4 py-3 text-center">Late</th>
                  <th className="px-4 py-3 text-center">Days</th>
                  <th className="px-4 py-3 text-left w-48">Attendance %</th>
                </tr>
              </thead>
              <tbody>
                {perStudent.map((s) => (
                  <tr key={s.student_id} className="border-t hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-3 font-medium text-gray-800">
                      {s.name}
                      <div className="text-xs text-gray-400">{s.student_id}</div>
                    </td>
                    <td className="px-4 py-3 text-gray-500">{s.dept}</td>
                    <td className="px-4 py-3 text-center text-green-600 font-semibold">{s.present}</td>
                    <td className="px-4 py-3 text-center text-yellow-600 font-semibold">{s.late}</td>
                    <td className="px-4 py-3 text-center text-gray-600">{s.days_attended}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <PctBar pct={s.attendance_pct} />
                        <PctBadge pct={s.attendance_pct} />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
