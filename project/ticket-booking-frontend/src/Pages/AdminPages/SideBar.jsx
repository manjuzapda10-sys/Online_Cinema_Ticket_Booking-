import { NavLink, useNavigate } from "react-router-dom";
import { LayoutDashboard, Calendar, Ticket, LogOut } from "lucide-react";

const SideBar = () => {
  const navigate = useNavigate();

  const menuItems = [
    { name: "Dashboard", icon: LayoutDashboard, path: "/admin/dashboard" },
    { name: "Bookings", icon: Calendar, path: "/admin/bookings" },
    { name: "Events", icon: Ticket, path: "/admin/events" },
  ];

  const handleLogoutConfirm = () => {
    localStorage.removeItem("authDetail-tickethub");
    navigate("/login");
  };

  return (
    <aside className="fixed top-0 left-0 w-72 h-screen bg-[#0f172a] flex flex-col border-r border-indigo-900/40 z-50 overflow-hidden shadow-2xl">
      {/* Header / Brand */}
      <div className="p-6 border-b border-indigo-900/40 shrink-0">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 bg-indigo-900/70 rounded-2xl flex items-center justify-center shadow-inner border border-indigo-800/60">
            <img src="/logo.svg" alt="Logo" className="w-9 h-9 opacity-95" />
          </div>
          <div>
            <h2 className="text-xl font-semibold text-indigo-50">Admin Panel</h2>
            <p className="text-indigo-200/90 text-sm">Admin User</p>
          </div>
        </div>
      </div>

      {/* Menu */}
      <nav className="flex-1 p-5 space-y-2">
        {menuItems.map((item) => (
          <NavLink
            key={item.name}
            to={item.path}
            className={({ isActive }) =>
              `flex items-center gap-3 px-5 py-3.5 rounded-xl transition-all duration-300 ${
                isActive
                  ? "bg-indigo-900/60 text-indigo-50 font-medium shadow-md scale-[1.02]"
                  : "text-indigo-100 hover:bg-indigo-900/40 hover:text-indigo-50 hover:shadow-[0_4px_12px_rgba(79,70,229,0.15)]"
              }`
            }
          >
            <item.icon size={22} />
            <span>{item.name}</span>
          </NavLink>
        ))}
      </nav>

      {/* Logout */}
      <div className="p-6 border-t border-indigo-900/40 shrink-0">
        <button
          onClick={handleLogoutConfirm}
          className="w-full flex items-center justify-center gap-3 py-3.5 rounded-xl bg-indigo-900/60 text-indigo-100 font-medium hover:bg-indigo-800 hover:text-white transition-all duration-200 border border-indigo-800/50 shadow-sm"
        >
          <LogOut size={18} />
          Logout
        </button>
      </div>
    </aside>
  );
};

export default SideBar;