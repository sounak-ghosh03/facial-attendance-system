import { useState, useEffect } from "react";
import axios from "axios";

export default function Reports() {
   const [attendance, setAttendance] = useState([]);

   useEffect(() => {
      const fetch = async () => {
         const { data } = await axios.get("/api/attendance/today");
         setAttendance(data);
      };
      fetch();
   }, []);

   return (
      <div className="p-6">
         <h1 className="text-3xl font-bold mb-6">Today's Attendance</h1>
         <div className="bg-white rounded-lg shadow overflow-hidden">
            <table className="w-full">
               <thead className="bg-gray-100">
                  <tr>
                     <th className="px-6 py-3 text-left">Name</th>
                     <th className="px-6 py-3 text-left">Student ID</th>
                     <th className="px-6 py-3 text-left">Department</th>
                     <th className="px-6 py-3 text-left">Time</th>
                     <th className="px-6 py-3 text-left">Confidence</th>
                  </tr>
               </thead>
               <tbody>
                  {attendance.map((a) => (
                     <tr key={a.id} className="border-b">
                        <td className="px-6 py-4">{a.name}</td>
                        <td className="px-6 py-4">{a.student_id}</td>
                        <td className="px-6 py-4">{a.dept || "-"}</td>
                        <td className="px-6 py-4">
                           {new Date(a.timestamp).toLocaleTimeString(
                              undefined,
                              {
                                 hour: "2-digit",
                                 minute: "2-digit",
                                 second: "2-digit",
                              },
                           )}
                        </td>{" "}
                        <td className="px-6 py-4">{a.confidence}%</td>
                     </tr>
                  ))}
               </tbody>
            </table>
         </div>
      </div>
   );
}
