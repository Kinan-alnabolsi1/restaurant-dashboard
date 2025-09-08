import SidebarItem from "./SidebarItem";
import { Home, Utensils, X, LogOut } from "lucide-react";
import api from "../api/axios";
import { useNavigate } from "react-router-dom";
import logo from "../assets/antika_logo.png";
import { motion, AnimatePresence } from "framer-motion";
import { useState } from "react";
import { FaTachometerAlt } from "react-icons/fa";


export default function Sidebar({ open, setOpen }) {
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  

const handleLogout = async () => {
  setLoading(true);
  setShowLogoutModal(false);

  try {
    await api.post("/logout");
  } catch (error) {
    console.error("Logout failed:", error);
  } finally {
    localStorage.removeItem("token");
    navigate("/");
    setLoading(false);
  }
};

if (loading) {
    return (
      <div className="fixed inset-0 bg-black/70 flex items-center justify-center p-4 z-50">
        <div className="text-center text-xl text-gray-700 dark:text-gray-300">
          <FaTachometerAlt className="animate-spin text-4xl text-gray-500 mb-4 mx-auto" />
          <p>Loading</p>
        </div>
      </div>
    );
  }

  return (
    <>
      {open && (
        <div
          className="fixed inset-0 bg-black/50 z-40 md:hidden"
          onClick={() => setOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed top-0 left-0 z-50 h-full w-64 bg-gray-800 p-4 transform transition-transform duration-300
        ${open ? "translate-x-0" : "-translate-x-full"} md:translate-x-0`}
      >
        <div className="flex justify-end items-center mb-6 md:hidden">
          <button onClick={() => setOpen(false)} className="p-1">
            <X />
          </button>
        </div>

        <div className="flex justify-center items-center">
          <img src={logo} alt="" className="w-32 h-32" />
        </div>

        <nav className="space-y-2">
          <div onClick={() => setOpen(false)}>
            <SidebarItem to="/dashboard" icon={Home} label="Dashboard" />
          </div>
          <div onClick={() => setOpen(false)}>
            <SidebarItem to="/categories" icon={Utensils} label="Categoris" />
          </div>
          <div onClick={() => setOpen(false)}>
            <SidebarItem to="/meals" icon={Utensils} label="Meals" />
          </div>
          <button
            onClick={() => setShowLogoutModal(true)}
            className="flex items-center gap-3 px-4 py-2 rounded-lg text-gray-300 hover:bg-gray-700 w-full cursor-pointer"
          >
            <LogOut size={20} />
            Logout
          </button>
        </nav>
      </aside>

      {/* Modal (خليها برا السايدبار) */}
      {showLogoutModal && (
        <AnimatePresence>
            <motion.div
              key="overlay"
              className="fixed inset-0 bg-black/70 flex items-center justify-center p-4 z-50"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <motion.div
                key="modal"
                className="bg-white dark:bg-gray-800 rounded-3xl p-6 w-full max-w-lg shadow-lg"
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.8, opacity: 0 }}
                transition={{ duration: 0.2 }}
              >
                <h2 className="text-lg font-bold mb-4 text-red-600">
                  Confirm logout
                </h2>
                <p className="mb-6">Are you sure you want to log out ?</p>
                <div className="flex justify-end gap-3">
                  <button
                    className="px-3 py-1 text-gray-800 bg-gray-200 rounded-lg hover:bg-gray-300 cursor-pointer"
                    onClick={() => setShowLogoutModal(false)}
                  >
                    cancel
                  </button>
                  <button
                    className="px-3 py-1 rounded-lg bg-red-600 text-white hover:bg-red-700 cursor-pointer"
                    onClick={handleLogout}
                  >
                    logout
                  </button>
                </div>
              </motion.div>
            </motion.div>
        </AnimatePresence>
      )}
    </>
  );

}
