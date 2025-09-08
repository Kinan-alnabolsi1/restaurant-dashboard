import { NavLink } from "react-router-dom";

export default function SidebarItem({ to, icon: Icon, label }) {
  return (
    <NavLink
      to={to}
      className={({ isActive }) =>
        `flex items-center gap-3 px-4 py-2 rounded-lg transition-colors ${
          isActive
            ? "bg-yellow-500 text-white"
            : "text-gray-100 hover:bg-gray-700"
        }`
      }
    >
      <Icon size={20} />
      {label}
    </NavLink>
  );
}
