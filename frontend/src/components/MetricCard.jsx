const colorMap = {
   blue: "bg-blue-50 text-blue-700 border-blue-100",
   green: "bg-green-50 text-green-700 border-green-100",
   yellow: "bg-yellow-50 text-yellow-700 border-yellow-100",
   red: "bg-red-50 text-red-700 border-red-100",
   gray: "bg-gray-50 text-gray-700 border-gray-100",
};

export default function MetricCard({ title, value, icon, color = "gray" }) {
   return (
      <div
         className={`rounded-xl border shadow-sm p-5 ${colorMap[color] || colorMap.gray}`}
      >
         <div className="flex items-center justify-between">
            <div>
               <p className="text-xs font-semibold uppercase tracking-wide opacity-70">
                  {title}
               </p>
               <p className="text-4xl font-bold mt-1">{value}</p>
            </div>
            <div className="text-4xl opacity-80">{icon}</div>
         </div>
      </div>
   );
}
