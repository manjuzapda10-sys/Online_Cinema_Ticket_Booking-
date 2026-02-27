import { Bell, LogOut } from "lucide-react";
import { NavLink, useNavigate } from "react-router-dom";

const Header = () => {
  const navigate = useNavigate();

  const navClass = ({ isActive }) =>
    isActive
      ? "text-indigo-200 border-b-2 border-indigo-500/70 pb-1 font-medium scale-105 transition-all duration-300"
      : "text-gray-200 hover:text-indigo-100 hover:scale-110 hover:shadow-[0_4px_12px_rgba(99,102,241,0.25)] transition-all duration-300";

  const name = JSON.parse(localStorage.getItem('authDetail-tickethub')).name
    .split(" ")[0];

  const handleLogoutConfirm = () => {
    localStorage.removeItem('authDetail-tickethub');
    navigate("/login");
  };

  return (
    <>
      <header className="w-full bg-[#0f172a] shadow-xl px-6 py-5 border-b border-indigo-900/40">
        <div className="flex items-center justify-between">
          {/* Left Section */}
          <div className="flex items-center gap-5">
            <div className="bg-indigo-900/70 w-12 h-12 rounded-2xl flex items-center justify-center shadow-inner border border-indigo-800/60">
              <span className="text-indigo-100 font-bold text-xl">
                <img src="/logo.svg" alt="Logo" className="w-8 h-8 opacity-95" />
              </span>
            </div>
            <div>
              <h1 className="text-2xl font-semibold text-indigo-50">Auston Cinema</h1>
              <p className="text-sm text-indigo-200/90">Hi, {name}</p>
            </div>
          </div>

          {/* Right Section */}
          <div className="flex items-center gap-5">
            <button className="p-2.5 rounded-full hover:bg-indigo-900/50 transition-all duration-200">
              <Bell className="w-5 h-5 text-indigo-200 hover:text-indigo-100 transition-colors" />
            </button>

            <button
              onClick={handleLogoutConfirm}
              className="cursor-pointer flex items-center gap-2 px-5 py-2.5 bg-indigo-900/60 text-indigo-100 rounded-xl hover:bg-indigo-800 hover:text-white transition-all duration-200 border border-indigo-800/50 shadow-sm"
            >
              <LogOut className="w-4 h-4 text-indigo-200" />
              <span className="text-sm font-medium">Logout</span>
            </button>
          </div>
        </div>

        {/* Navigation */}
        <nav className="w-full mt-5">
          <ul className="flex items-center gap-8 text-sm font-medium">
            <NavLink to="/user/dashboard" className={navClass}>
              Dashboard
            </NavLink>
            <NavLink to="/user/my-bookings" className={navClass}>
              My Bookings
            </NavLink>
            <NavLink to="/user/events" className={navClass}>
              Movies
            </NavLink>
            <NavLink to="/user/profile" className={navClass}>
              Profile
            </NavLink>
          </ul>
        </nav>
      </header>
    </>
  );
};

export default Header;