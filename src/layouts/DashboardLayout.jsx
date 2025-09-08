import { useEffect, useState } from "react";
import Sidebar from "../components/Sidebar";
import { Outlet, Navigate } from "react-router-dom";

export default function DashboardLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

    const storedToken = localStorage.getItem("token");
    
    if (!storedToken) {
      return <Navigate to="/" replace />;
    }
  return (
    <div className="min-h-screen bg-gray-900 text-white">
      <Sidebar open={sidebarOpen} setOpen={setSidebarOpen} />

      <div className="flex-1 flex flex-col">
        <header className="bg-gray-800 p-4 flex items-center justify-between md:hidden">
          <button
            onClick={() => setSidebarOpen(true)}
            className="p-2 bg-gray-700 rounded"
          >
            ☰
          </button>
          <h1 className="text-lg font-semibold">Dashboard</h1>
        </header>

        <main className="flex-1 p-6 md:ml-64">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
