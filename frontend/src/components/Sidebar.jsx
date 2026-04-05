import { Link, useLocation } from "react-router-dom";

export default function Sidebar() {
   const location = useLocation();
   const links = [
      { path: "/", label: "📊 Dashboard" },
      { path: "/students", label: "👥 Students" },
      { path: "/reports", label: "📈 Reports" },
   ];

   return (
      <div className="w-64 bg-gray-900 text-white h-screen p-4">
         <h1 className="text-2xl font-bold mb-8">Face Attendance</h1>
         <nav className="space-y-2">
            {links.map((link) => (
               <Link
                  key={link.path}
                  to={link.path}
                  className={`block px-4 py-3 rounded ${location.pathname === link.path ? "bg-blue-600" : "hover:bg-gray-800"}`}
               >
                  {link.label}
               </Link>
            ))}
         </nav>
      </div>
   );
}
