import { useState, useEffect } from "react";
import {
  FaFacebookF,
  FaTwitter,
  FaYoutube,
  FaLinkedinIn,
  FaUserAlt,
} from "react-icons/fa";
import { IoIosLogOut } from "react-icons/io";
import { MdDashboard } from "react-icons/md";
import { Link, NavLink } from "react-router-dom";
import { FaBars, FaTimes } from "react-icons/fa";
import { useUser } from "../Provider/UseProvider";
import AxiosInstance from "./AxiosInstance";

export default function Navbar() {
  const [showMobileMenu, setShowMobileMenu] = useState(false);
  const [instituteInfo, setInstituteInfo] = useState(null);
  const { user } = useUser();

  const fetchInstitution = async () => {
    try {
      const res = await AxiosInstance.get("institutions/");
      setInstituteInfo(res.data[0]);
    } catch (err) {
      console.error("Failed to fetch institution info:", err);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("user");
    window.location.reload();
  };

  useEffect(() => {
    fetchInstitution();
  }, []);

  return (
    <>
      <header>
        {/* ---------------- Top Bar ---------------- */}
        <div className="bg-[#101828] backdrop-blur-md text-white py-2 hidden md:block">
          <div className="max-w-7xl mx-auto px-4 flex justify-between items-center">
            {/* Left: Contact Info */}
            <div className="text-sm text-white/80 flex items-center space-x-6">
              {instituteInfo?.contact_email && (
                <a
                  href={`mailto:${instituteInfo.contact_email}`}
                  className="hover:text-cyan-300"
                >
                  ✉ {instituteInfo.contact_email}
                </a>
              )}
              {instituteInfo?.contact_phone && (
                <a
                  href={`tel:${instituteInfo.contact_phone}`}
                  className="hover:text-cyan-300"
                >
                  ☎ {instituteInfo.contact_phone}
                </a>
              )}
            </div>

            {/* Right: Social + Login/Dashboard */}
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-3 text-sm">
                <a
                  href="https://www.facebook.com/share/1FRioaFnjP/"
                  className="hover:text-cyan-300"
                >
                  <FaFacebookF />
                </a>
              </div>
              <div className="h-4 w-px bg-white/30" />
              {!user ? (
                <Link
                  to="/login"
                  className="flex items-center space-x-1 text-sm font-medium hover:text-cyan-300"
                >
                  <FaUserAlt />
                  <span>Login</span>
                </Link>
              ) : user.role === "Admin" ? (
                <Link
                  to="/dashboard"
                  className="flex items-center space-x-1 text-sm font-medium hover:text-cyan-300"
                >
                  <MdDashboard />
                  <span>Dashboard</span>
                </Link>
              ) : (
                <button
                  onClick={handleLogout}
                  className="flex items-center space-x-1 text-sm font-medium text-red-300 hover:text-red-500"
                >
                  <IoIosLogOut />
                  <span>Logout</span>
                </button>
              )}
            </div>
          </div>
        </div>

        {/* ---------------- Main Navbar ---------------- */}
        <div className="bg-[#1E2939] backdrop-blur-md text-white shadow-md border-b border-white/10">
          <div className="max-w-7xl mx-auto flex justify-between items-center px-4 py-3">
            {/* Logo + Name */}
            <Link to="/" className="flex items-center space-x-4">
              <img
                src={instituteInfo?.logo}
                alt="Logo"
                className="w-12 h-12 rounded-full object-cover border border-white/20 shadow-md"
              />
              <div className="flex flex-col">
                <h1 className="text-xl md:text-2xl font-extrabold text-white drop-shadow">
                  {instituteInfo?.name}
                </h1>
                <p className="text-xs text-white/80">
                  {instituteInfo?.address}
                </p>
              </div>
            </Link>

            {/* Desktop Nav */}
            <nav className="hidden md:flex items-center space-x-8 text-sm md:text-base font-semibold">
              {[
                { path: "/", label: "হোম" },
                { path: "/aboutcollege", label: "আমাদের সম্পর্কে" },
                { path: "/routine", label: "রুটিন" },
                { path: "/results", label: "ফলাফল" },
                { path: "/faculty", label: "শিক্ষক ও কর্মচারী" },
                { path: "/gallery", label: "গ্যালারি" },
                { path: "/notice", label: "নোটিশ" },
                { path: "/contact", label: "যোগাযোগ" },
              ].map(({ path, label }) => (
                <NavLink
                  key={path}
                  to={path}
                  className={({ isActive }) =>
                    isActive
                      ? "text-cyan-300 border-b-2 border-cyan-300 pb-1"
                      : "text-white hover:text-cyan-300 transition-colors duration-300"
                  }
                >
                  {label}
                </NavLink>
              ))}
            </nav>

            {/* Mobile Toggle */}
            <button
              onClick={() => setShowMobileMenu(!showMobileMenu)}
              className="md:hidden text-white"
            >
              {showMobileMenu ? <FaTimes size={24} /> : <FaBars size={24} />}
            </button>
          </div>
        </div>

        {/* ---------------- Mobile Menu ---------------- */}
        {showMobileMenu && (
          <div className="md:hidden bg-white/10 backdrop-blur-md text-white px-4 pb-4 pt-2 space-y-3 font-semibold border-t border-white/10">
            {[
              { label: "হোম", path: "/" },
              { label: "আমাদের সম্পর্কে", path: "/aboutcollege" },
              { label: "রুটিন", path: "/routine" },
              { label: "ফলাফল", path: "/results" },
              { label: "শিক্ষক ও কর্মচারী", path: "/faculty" },
              { label: "গ্যালারি", path: "/gallery" },
              { label: "নোটিশ", path: "/notice" },
              { label: "যোগাযোগ", path: "/contact" },
            ].map(({ label, path }) => (
              <NavLink
                key={path}
                to={path}
                className="block hover:text-cyan-300"
                onClick={() => setShowMobileMenu(false)}
              >
                {label}
              </NavLink>
            ))}

            {/* Mobile bottom part */}
            <div className="border-t border-white/20 mt-4 pt-4">
              <div className="flex flex-col space-y-3">
                {/* Contact Info */}
                {instituteInfo?.contact_email && (
                  <a
                    href={`mailto:${instituteInfo.contact_email}`}
                    className="hover:text-cyan-300 text-sm"
                  >
                    ✉ {instituteInfo.contact_email}
                  </a>
                )}
                {instituteInfo?.contact_phone && (
                  <a
                    href={`tel:${instituteInfo.contact_phone}`}
                    className="hover:text-cyan-300 text-sm"
                  >
                    ☎ {instituteInfo.contact_phone}
                  </a>
                )}

                {/* Login/Dashboard */}
                {!user ? (
                  <Link
                    to="/login"
                    className="flex items-center space-x-2 text-cyan-300 hover:text-cyan-100"
                    onClick={() => setShowMobileMenu(false)}
                  >
                    <FaUserAlt />
                    <span>Login</span>
                  </Link>
                ) : user.role === "Admin" ? (
                  <Link
                    to="/dashboard"
                    className="flex items-center space-x-2 text-cyan-300 hover:text-cyan-100"
                    onClick={() => setShowMobileMenu(false)}
                  >
                    <MdDashboard />
                    <span>Dashboard</span>
                  </Link>
                ) : (
                  <button
                    onClick={handleLogout}
                    className="flex items-center space-x-2 text-red-300 hover:text-red-500"
                  >
                    <IoIosLogOut />
                    <span>Logout</span>
                  </button>
                )}

                {/* Social Icons */}
                <div className="flex items-center space-x-3 text-white/80">
                  <a href="#" className="hover:text-cyan-300">
                    <FaFacebookF />
                  </a>
                  <a href="#" className="hover:text-cyan-300">
                    <FaTwitter />
                  </a>
                  <a href="#" className="hover:text-cyan-300">
                    <FaYoutube />
                  </a>
                  <a href="#" className="hover:text-cyan-300">
                    <FaLinkedinIn />
                  </a>
                </div>
              </div>
            </div>
          </div>
        )}
      </header>
    </>
  );
}
