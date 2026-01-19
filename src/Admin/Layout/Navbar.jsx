// src/Admin/Layout/Navbar.jsx
import React, { useEffect, useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { IoChevronDown, IoLogOut, IoMenu, IoClose } from "react-icons/io5";
import api from "../../utils/api";
import { useAuth } from "../../contexts/AuthContext";

/**
 * Admin Navbar (responsive)
 * - Desktop: fixed top bar
 * - Mobile: top bar with hamburger -> slide-in sidebar
 *
 * Uses Tailwind classes (mobile-first)
 */
export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState(null);
  const location = useLocation();
  const auth = useAuth();
  const { logout } = auth ?? {};

  const navItems = [
    { label: "Dashboard", to: "/admin/" },
    {
      label: "User",
      children: [
        { label: "Add User", to: "/admin/add-user" },
        { label: "Manage User", to: "/admin/manage-user" },
      ],
    },
    {
      label: "Booking",
      children: [
        { label: "Create Booking", to: "/admin/create-booking" },
        { label: "Manage Bookings", to: "/admin/manage-bookings" },
      ],
    },
    {
      label: "Room",
      children: [
        { label: "Create Room", to: "/admin/add-room" },
        { label: "Manage Room", to: "/admin/manage-room" },
      ],
    },
  ];

  // Open matching dropdown on route change and close mobile menu
  useEffect(() => {
    const path = location.pathname;
    const found = navItems.find((item) =>
      item.children?.some((c) => path.startsWith(c.to))
    );
    if (found) setOpenDropdown(found.label);
    else setOpenDropdown(null);

    // close mobile sidebar on route change
    setMobileOpen(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.pathname]);

  const toggleDropdown = (label) =>
    setOpenDropdown((prev) => (prev === label ? null : label));

  // NavLink class helper used for mobile links
  const mobileLinkClass = ({ isActive }) =>
    `block px-3 py-2 rounded-md text-sm ${isActive ? "bg-white/10 font-semibold" : "hover:bg-white/5"}`;

  // Logout flow (calls backend logout endpoint if available, then clears client state)
  const handleLogout = async () => {
    try {
      // backend logout (optional) - clear httpOnly cookie if server implements this route
      await api.post("/api/auth/logout", {}, { withCredentials: true });
    } catch (err) {
      // ignore errors (endpoint may not exist)
      // console.debug("logout endpoint missing or failed", err);
    }

    try {
      // Use AuthContext logout which clears local/session storage and navigates to signin
      if (typeof logout === "function") {
        logout("/admin/signin");
      } else {
        // Fallback: clear storage and navigate manually
        try {
          localStorage.removeItem("admin_user");
          sessionStorage.removeItem("admin_user");
          localStorage.removeItem("admin_isAdmin");
          sessionStorage.removeItem("admin_isAdmin");
        } catch {}
        window.location.href = "/admin/signin";
      }
    } catch (e) {
      // final fallback
      window.location.href = "/admin/signin";
    }
  };

  return (
    <>
      {/* Mobile top bar */}
      <header className="lg:hidden flex items-center justify-between bg-slate-900 text-white px-4 py-3 shadow fixed top-0 left-0 right-0 z-50">
        <div className="flex items-center gap-3">
          <img src="/images/M_LOGO_WHITE.fw.png" alt="Logo" className="w-10 h-10 object-contain" />
          <span className="font-semibold">Admin Panel</span>
        </div>

        <div className="flex items-center gap-2">
          <button
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            onClick={() => setMobileOpen((s) => !s)}
            className="p-2 rounded-md hover:bg-white/10 focus:outline-none focus:ring-2 focus:ring-white/30"
          >
            {mobileOpen ? <IoClose size={22} /> : <IoMenu size={22} />}
          </button>

          <button
            aria-label="Logout"
            onClick={handleLogout}
            className="p-2 rounded-md hover:bg-white/10 focus:outline-none ml-1"
            title="Logout"
          >
            <IoLogOut size={20} />
          </button>
        </div>
      </header>

      {/* Sidebar - mobile slides in */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-slate-900 text-white flex flex-col justify-between transform transition-transform duration-300
          ${mobileOpen ? "translate-x-0" : "-translate-x-full"}`}
        role="navigation"
        aria-label="Admin sidebar"
      >
        {/* TOP: Logo & Links for mobile */}
        <div>
          <div className="flex items-center gap-3 px-6 py-6 border-b border-white/5">
            <img src="/images/M_LOGO_WHITE.fw.png" alt="Logo" className="w-14 h-14 object-contain" />
            <div>
              <div className="text-lg font-semibold">My Hotel</div>
              <div className="text-xs text-white/70">Admin Panel</div>
            </div>
          </div>

          <nav className="px-2 py-4">
            <ul className="space-y-1">
              {navItems.map((item) => (
                <li key={item.label}>
                  {item.children ? (
                    <>
                      <button
                        onClick={() => toggleDropdown(item.label)}
                        aria-expanded={openDropdown === item.label}
                        className="w-full flex items-center justify-between px-3 py-2 text-sm rounded-md hover:bg-white/5 focus:outline-none"
                      >
                        <span className="flex items-center gap-3">
                          <span>{item.label}</span>
                        </span>
                        <IoChevronDown
                          className={`transition-transform ${openDropdown === item.label ? "rotate-180" : ""}`}
                          aria-hidden
                        />
                      </button>

                      <ul
                        className={`mt-1 ml-2 overflow-hidden transition-[max-height] duration-200 text-sm ${
                          openDropdown === item.label ? "max-h-96" : "max-h-0"
                        }`}
                      >
                        {item.children.map((c) => (
                          <li key={c.to}>
                            <NavLink to={c.to} className={mobileLinkClass} onClick={() => setMobileOpen(false)}>
                              <span className="pl-2">{c.label}</span>
                            </NavLink>
                          </li>
                        ))}
                      </ul>
                    </>
                  ) : (
                    <NavLink to={item.to} className={mobileLinkClass} onClick={() => setMobileOpen(false)}>
                      {item.label}
                    </NavLink>
                  )}
                </li>
              ))}
            </ul>
          </nav>
        </div>

        {/* BOTTOM: logout */}
        <div className="px-4 py-6 border-t border-white/5">
          <button
            type="button"
            className="w-full flex items-center gap-3 px-3 py-2 rounded-md hover:bg-white/5 focus:outline-none"
            onClick={handleLogout}
          >
            <IoLogOut size={20} />
            <span className="text-sm">Logout</span>
          </button>
        </div>
      </aside>

      {/* Desktop Top Navbar */}
      <header className="hidden lg:flex fixed top-0 left-0 right-0 z-40 bg-slate-900 text-white shadow">
        <nav className="container mx-auto flex items-center justify-between px-6 py-4">
          <div className="flex items-center gap-4">
            <img src="/images/M_LOGO_WHITE.fw.png" alt="Logo" className="w-10 h-10 object-contain" />
            <div className="text-lg font-semibold">Marathon Admin</div>
          </div>

          <ul className="flex items-center gap-6">
            {navItems.map((item) => (
              <li key={item.label} className="relative group">
                {item.children ? (
                  <>
                    <button
                      onClick={() => toggleDropdown(item.label)}
                      aria-expanded={openDropdown === item.label}
                      className="flex items-center gap-1 text-sm rounded-md px-4 hover:text-white/70 focus:outline-none"
                    >
                      <span>{item.label}</span>
                      <IoChevronDown
                        className={`transition-transform ${openDropdown === item.label ? "rotate-180" : ""}`}
                        aria-hidden
                      />
                    </button>

                    <ul
                      className={`absolute top-full left-1/2 -translate-x-1/2 mt-2 py-1 bg-slate-800 rounded-md shadow-lg overflow-hidden transition-[max-height] duration-200 text-sm ${
                        openDropdown === item.label ? "max-h-96" : "max-h-0"
                      }`}
                    >
                      {item.children.map((c) => (
                        <li key={c.to} className="px-4">
                          <NavLink to={c.to} className="block px-4 py-2 hover:bg-slate-700">
                            {c.label}
                          </NavLink>
                        </li>
                      ))}
                    </ul>
                  </>
                ) : (
                  <NavLink
                    to={item.to}
                    className={({ isActive }) =>
                      `text-sm transition-colors ${isActive ? "text-white/100 font-semibold" : "text-white/70 hover:text-white"}`
                    }
                  >
                    {item.label}
                  </NavLink>
                )}
              </li>
            ))}

            <li>
              <button
                type="button"
                className="flex items-center gap-2 text-sm rounded-md px-3 py-2 hover:bg-white/10 focus:outline-none"
                onClick={handleLogout}
              >
                <IoLogOut size={20} />
                <span>Logout</span>
              </button>
            </li>
          </ul>
        </nav>
      </header>

      {/* Mobile overlay when sidebar open */}
      {mobileOpen && <div className="fixed inset-0 z-40 bg-black/40 lg:hidden" onClick={() => setMobileOpen(false)} aria-hidden="true" />}
    </>
  );
}
