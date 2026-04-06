import { Link, useLocation } from "react-router-dom";

export default function Sidebar() {
   const location = useLocation();
   const links = [
      { path: "/", label: "📊 Dashboard" },
      { path: "/students", label: "👥 Students" },
      { path: "/analytics", label: "📉 Analytics" },
      { path: "/reports", label: "📈 Reports" },
   ];

   return (
      <div className="w-64 bg-gray-900 text-white h-screen p-4 flex flex-col">
         <div className="mb-8">
            <h1 className="text-xl font-bold leading-tight">Face Attendance</h1>
            <p className="text-xs text-gray-400 mt-1">
               Smart Recognition System
            </p>
         </div>
         <nav className="space-y-1 flex-1">
            {links.map((link) => (
               <Link
                  key={link.path}
                  to={link.path}
                  className={`block px-4 py-3 rounded-lg text-sm font-medium transition-colors ${
                     location.pathname === link.path
                        ? "bg-blue-600 text-white"
                        : "text-gray-300 hover:bg-gray-800 hover:text-white"
                  }`}
               >
                  {link.label}
               </Link>
            ))}
         </nav>
         <div className="text-xs text-gray-500 pt-4 border-t border-gray-700">
            v2.0 — Smart Attendance
         </div>
      </div>
   );
}
