import { BrowserRouter, Routes, Route } from "react-router-dom";
import Sidebar from "./components/Sidebar";
import Dashboard from "./pages/Dashboard";
import Students from "./pages/Students";
import Reports from "./pages/Reports";
import Analytics from "./pages/Analytics";

export default function App() {
   return (
      <BrowserRouter>
         <div className="flex">
            <Sidebar />
            <div className="flex-1 bg-gray-100 min-h-screen">
               <Routes>
                  <Route path="/" element={<Dashboard />} />
                  <Route path="/students" element={<Students />} />
                  <Route path="/analytics" element={<Analytics />} />
                  <Route path="/reports" element={<Reports />} />
               </Routes>
            </div>
         </div>
      </BrowserRouter>
   );
}
