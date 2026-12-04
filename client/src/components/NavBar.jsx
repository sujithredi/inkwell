// client/src/components/NavBar.jsx
//
// Base (unprefixed) classes target mobile first (Section 4.5).
// md: and lg: prefixes layer on enhancements for larger viewports —
// never the reverse.
import { NavLink } from "react-router-dom";

export function NavBar() {
  const linkClass = ({ isActive }) =>
    `text-sm ${isActive ? "font-semibold text-indigo-600" : "text-gray-600 hover:text-gray-900"}`;

  return (
    <nav className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 border-b border-gray-200 text-left">
      <NavLink to="/" className="font-bold text-lg text-gray-900 no-underline">
        Inkwell
      </NavLink>
      <div className="flex items-center gap-4">
        <NavLink to="/" end className={linkClass}>
          Feed
        </NavLink>
        <NavLink to="/write" className={linkClass}>
          Write
        </NavLink>
        <NavLink to="/login" className={linkClass}>
          Account
        </NavLink>
      </div>
    </nav>
  );
}
