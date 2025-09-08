import { BrowserRouter, Routes, Route } from "react-router-dom";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import ManageMeals from "./pages/ManageMeals";
import DashboardLayout from "./layouts/DashboardLayout";
import ManageCategories from "./pages/ManageCategories";


export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route element={<DashboardLayout />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/meals" element={<ManageMeals />} />
          <Route path="/categories" element={<ManageCategories />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
