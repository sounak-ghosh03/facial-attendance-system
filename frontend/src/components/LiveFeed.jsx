export default function LiveFeed() {
   return (
      <div className="bg-white rounded-lg shadow p-4">
         <h2 className="text-xl font-bold mb-4">Live Camera Feed</h2>
         <img
            src="http://localhost:8000/api/camera/stream"
            alt="Live Feed"
            className="w-full rounded border"
         />
      </div>
   );
}
