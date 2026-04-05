import { useState, useEffect } from "react";
import axios from "axios";

export default function Students() {
   const [students, setStudents] = useState([]);
   const [studentId, setStudentId] = useState("");
   const [name, setName] = useState("");
   const [dept, setDept] = useState("");
   const [image, setImage] = useState(null);

   const fetchStudents = async () => {
      const { data } = await axios.get("/api/students");
      setStudents(data);
   };

   useEffect(() => {
      fetchStudents();
   }, []);

   const handleSubmit = async (e) => {
      e.preventDefault();
      const formData = new FormData();
      formData.append("student_id", studentId);
      formData.append("name", name);
      formData.append("dept", dept);
      formData.append("image", image);
      await axios.post("/api/students/", formData);
      setStudentId("");
      setName("");
      setDept("");
      setImage(null);
      fetchStudents();
   };

   const handleDelete = async (id) => {
      await axios.delete(`/api/students/${id}`);
      fetchStudents();
   };

   return (
      <div className="p-6">
         <h1 className="text-3xl font-bold mb-6">Students</h1>
         <div className="grid grid-cols-2 gap-6">
            <div className="bg-white rounded-lg shadow p-6">
               <h2 className="text-xl font-bold mb-4">Add Student</h2>
               <form onSubmit={handleSubmit} className="space-y-4">
                  <input
                     type="text"
                     placeholder="Student ID (e.g. CSB001)"
                     value={studentId}
                     onChange={(e) => setStudentId(e.target.value)}
                     className="w-full border rounded px-3 py-2"
                     required
                  />
                  <input
                     type="text"
                     placeholder="Name"
                     value={name}
                     onChange={(e) => setName(e.target.value)}
                     className="w-full border rounded px-3 py-2"
                     required
                  />
                  <input
                     type="text"
                     placeholder="Department"
                     value={dept}
                     onChange={(e) => setDept(e.target.value)}
                     className="w-full border rounded px-3 py-2"
                  />
                  <input
                     type="file"
                     accept="image/*"
                     onChange={(e) => setImage(e.target.files[0])}
                     className="w-full border rounded px-3 py-2"
                     required
                  />
                  <button
                     type="submit"
                     className="w-full bg-blue-600 text-white py-2 rounded hover:bg-blue-700"
                  >
                     Add Student
                  </button>
               </form>
            </div>
            <div className="bg-white rounded-lg shadow p-6">
               <h2 className="text-xl font-bold mb-4">Enrolled Students</h2>
               <div className="space-y-2">
                  {students.map((s) => (
                     <div
                        key={s.id}
                        className="flex justify-between items-center border-b pb-2"
                     >
                        <div>
                           <p className="font-medium">{s.name}</p>
                           <p className="text-sm text-gray-500">
                              {s.id} {s.dept && `• ${s.dept}`}
                           </p>
                        </div>
                        <button
                           onClick={() => handleDelete(s.id)}
                           className="text-red-600 hover:text-red-800"
                        >
                           Delete
                        </button>
                     </div>
                  ))}
               </div>
            </div>
         </div>
      </div>
   );
}
