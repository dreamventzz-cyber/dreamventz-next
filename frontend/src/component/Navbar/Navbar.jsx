// PATH: client/src/component/Navbar/Navbar.jsx
import React, { useEffect, useState } from "react";
import { NavLink, useNavigate, Link, useLocation } from "react-router-dom";
import "./Navbar.css";
import {
  ClipboardDocumentListIcon,
  CheckCircleIcon,
  CurrencyRupeeIcon,
  UsersIcon,
  Cog6ToothIcon,
  ChatBubbleLeftRightIcon,
  BellIcon,
  ChevronDownIcon,
} from "@heroicons/react/24/outline";
import { FaMoon, FaSun } from "react-icons/fa";
import axios from "axios";
import { useDispatch, useSelector } from "react-redux";
import {
  clearLoggedInUser,
  selectLoggedInUser,
  setLoggedInUser,
} from "../UserLogin/authSlice";
import toast from "react-hot-toast";
import { useNotifications } from "../../hooks/useNotifications";
import NotificationDropdown from "../../components/NotificationDropdown";

// Using unified Theme Switcher inside Navbar
// import ThemeToggle from "../ThemeToggle/ThemeToggle";

const Navbar = () => {
  const [userRole, setUserRole] = useState("");
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isProfileDropdownOpen, setIsProfileDropdownOpen] = useState(false);
  const [isNotificationDropdownOpen, setIsNotificationDropdownOpen] = useState(false);
  const [isPlanningToolsDropdownOpen, setIsPlanningToolsDropdownOpen] = useState(false);
  const [isMobilePlanningToolsOpen, setIsMobilePlanningToolsOpen] = useState(false);
  const [hoveredTool, setHoveredTool] = useState(null);
  const [showAuthChoiceModal, setShowAuthChoiceModal] = useState(false);

  const navigate = useNavigate();

  const openAuthChoiceModal = () => setShowAuthChoiceModal(true);
  const closeAuthChoiceModal = () => setShowAuthChoiceModal(false);
  const handleAuthChoice = (choice) => {
    setShowAuthChoiceModal(false);
    if (choice === "vendor") {
      navigate("/vendorlogin");
    } else {
      navigate("/userlogin");
    }
  };
  const location = useLocation();
  const userSignedIn = useSelector(selectLoggedInUser);
  const dispatch = useDispatch();

  const {
    notifications,
    unreadCount,
    markAsRead,
    markAllAsRead,
    deleteNotification,
  } = useNotifications();

  useEffect(() => {
    const checkUserRole = async () => {
      if (userSignedIn) {
        setUserRole(userSignedIn.role || "user");
        return;
      }
      const userString = localStorage.getItem("user");
      let token = null;
      if (userString) {
        try {
          const userObj = JSON.parse(userString);
          token = userObj.token;
        } catch (e) {
          token = null;
        }
      }
      if (!token) return;
      try {
        const res = await axios.post(
          `${process.env.NEXT_PUBLIC_BACKEND_URL}/user/check-auth`,
          {},
          {
            headers: { Authorization: `Bearer ${token}` },
            withCredentials: true,
          }
        );
        dispatch(
          setLoggedInUser(
            res.data.role === "user" ? res.data.user : res.data.vendor
          )
        );
        setUserRole(res.data.role);
      } catch (err) {
        localStorage.removeItem("user");
      }
    };
    checkUserRole();
  }, [userSignedIn, dispatch]);

  const handleLogout = async () => {
    try {
      await axios.post(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/user/logout`,
        {},
        { withCredentials: true }
      );
      localStorage.removeItem("user");
      dispatch(clearLoggedInUser());
      setUserRole("");
      toast.success("Logged out successfully!");
      navigate("/userlogin", { state: { from: location.pathname + location.search } });
    } catch (error) {
      localStorage.removeItem("user");
      dispatch(clearLoggedInUser());
      navigate("/userlogin", { state: { from: location.pathname + location.search } });
    }
  };

  const desktopLinkStyle = {
    fontSize: "clamp(14px, 0.8vw, 15px)",
    whiteSpace: "nowrap",
    font: "sans-serif",
  };

  const handleNavLinkClick = (e, navName, navPath) => {
    e.preventDefault();
    if (window.gtag) {
      window.gtag("event", "nav_click", {
        nav_name: navName,
        nav_path: navPath,
      });
    }
    setIsProfileDropdownOpen(false);
    setIsNotificationDropdownOpen(false);
    setIsMobileMenuOpen(false);
    setIsMobilePlanningToolsOpen(false);
    navigate(navPath, { replace: false });
  };

  const getLinkClass = ({ isActive }) =>
    `px-1 py-1 font-serif tracking-wider transition-all duration-200 border-b-2 ${isActive
      ? "text-[#001B44] border-[#001B44] font-bold dark:text-[#e2e8f0] dark:border-[#C9A84C]"
      : "text-[#001B44] border-transparent hover:text-[#0B71B9] hover:border-[#0B71B9]/30 font-bold dark:text-[#e2e8f0]"
    }`;

  const planningTools = [
    {
      name: "Event-Checklist",
      path: "/event-checklist",
      icon: CheckCircleIcon,
      description: "Organize your tasks and keep track of everything leading up to your day.",
    },
    {
      name: "Budget Advisor",
      path: "/budgetplanner",
      icon: CurrencyRupeeIcon,
      description: "Manage your event expenses and stay within your budget effortlessly.",
    },
    {
      name: "Guest list & RSVPs",
      path: "/guestmanager",
      icon: UsersIcon,
      description: "Easily manage your guest list, track RSVPs, and organize arrangements.",
    },
    {
      name: "Collaboration-Tool",
      path: "/collaboration-tool",
      icon: ClipboardDocumentListIcon,
      description: "Visualize your team planning progress and manage milestones effectively.",
    },
  ];

  return (
    <div className="navbar bg-white dark:bg-[#0f172a] border-b border-gray-100 dark:border-[#334155] flex items-center justify-between px-4 md:px-8 h-16 relative z-50 w-full shadow-sm">
      {/* HAMBURGER */}
      <div className="flex xl:hidden shrink-0">
        <button onClick={() => setIsMobileMenuOpen(true)}>
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-8 w-8 text-[#0B71B9]"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              d="M4 6h16M4 12h16M4 18h16"
            />
          </svg>
        </button>
      </div>

      {/* LOGO */}
      <div className="flex shrink-0 items-center xl:static absolute left-1/2 -translate-x-1/2 xl:translate-x-0 xl:left-auto">
        <Link className="flex items-center" to="/">

          {/* Light Logo */}
          <img
            src="/logo2.png"
            className="w-[155px] h-auto dark:hidden block"
            alt="DreamVentz Logo"
          />

          {/* Dark Logo */}
          <img
            src="/logo22.png"
            className="w-[155px] h-auto hidden dark:block"
            alt="DreamVentz Logo Dark"
          />

        </Link>
      </div>

      {/* CENTER NAV */}
      <div className="hidden xl:flex flex-1 justify-center px-4">
        <div className="flex items-center gap-x-6">
          <NavLink to="/" onClick={(e) => handleNavLinkClick(e, "Home", "/")} className={getLinkClass} style={desktopLinkStyle}>Home</NavLink>

          {/* Planning Tools Dropdown (Desktop) */}
          <div
            className="relative"
            onMouseEnter={() => setIsPlanningToolsDropdownOpen(true)}
            onMouseLeave={() => setIsPlanningToolsDropdownOpen(false)}
          >
            <button className="px-1 py-1 font-serif tracking-wider transition-all duration-200 border-b-2 text-[#001B44] border-transparent hover:text-[#0B71B9] hover:border-[#0B71B9]/30 font-bold dark:text-[#e2e8f0]" style={desktopLinkStyle}>
              Planning Tools
            </button>
            <div className={`absolute left-0 top-full pt-2 z-[60] w-[700px] transition-all duration-300 planning-dropdown-pane ${isPlanningToolsDropdownOpen ? "opacity-100 visible translate-y-0" : "opacity-0 invisible -translate-y-2 pointer-events-none"
              }`}>
              <div className="bg-white dark:bg-[#1e293b] rounded-2xl shadow-2xl border border-gray-100 dark:border-[#334155] overflow-hidden flex w-full">
                <div className="w-1/2 p-6 pr-4 border-r border-gray-100 dark:border-[#334155]">
                  <div className="flex items-center mb-4">
                    <span className="text-lg font-bold text-[#001B44] dark:text-[#e2e8f0]">Planning tools</span>
                    <span className="ml-2 text-xl text-[#0B71B9]">→</span>
                  </div>
                  <ul className="space-y-3">
                    {planningTools.map((tool) => (
                      <li key={tool.name} onMouseEnter={() => setHoveredTool(tool)} onMouseLeave={() => setHoveredTool(null)}>
                        <NavLink to={tool.path} onClick={(e) => handleNavLinkClick(e, tool.name, tool.path)} className="flex items-center gap-3 px-3 py-2 rounded-lg text-[#001B44] dark:text-[#e2e8f0] hover:bg-[#0B71B9]/10 transition-colors duration-150 font-medium text-base">
                          {React.createElement(tool.icon, { className: "h-5 w-5 text-[#0B71B9] flex-shrink-0" })}
                          {tool.name}
                        </NavLink>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="w-1/2 p-6 flex flex-col justify-between bg-slate-50 dark:bg-[#111827] rounded-r-2xl">
                  {hoveredTool ? (
                    <div className="p-4 bg-white dark:bg-[#1e293b] rounded-xl border border-gray-100 dark:border-[#334155] shadow-sm">
                      <span className="text-base font-bold text-[#001B44] dark:text-[#e2e8f0]">{hoveredTool.name}</span>
                      <p className="text-xs text-gray-500 dark:text-gray-400 mt-2 leading-relaxed">{hoveredTool.description}</p>
                    </div>
                  ) : (
                    <div className="text-xs font-bold tracking-widest text-gray-400 text-center my-auto">HOVER A TOOL TO EXPLORE DETAILS</div>
                  )}
                </div>
              </div>
            </div>
          </div>

          <NavLink to="/event-planning-services" onClick={(e) => handleNavLinkClick(e, "event-planning-services", "/event-planning-services")} className={getLinkClass} style={desktopLinkStyle}>Event Packages</NavLink>
          <NavLink to="/event-venues" onClick={(e) => handleNavLinkClick(e, "event-venues", "/event-venues")} className={getLinkClass} style={desktopLinkStyle}>Venues</NavLink>
          <NavLink to="/vendors" onClick={(e) => handleNavLinkClick(e, "Vendors", "/vendors")} className={getLinkClass} style={desktopLinkStyle}>Vendors</NavLink>
          <NavLink to="/blogs" onClick={(e) => handleNavLinkClick(e, "Blogs", "/blogs")} className={getLinkClass} style={desktopLinkStyle}>Blogs</NavLink>
          <NavLink to="/testimonials" onClick={(e) => handleNavLinkClick(e, "testimonials", "/testimonials")} className={getLinkClass} style={desktopLinkStyle}>Testimonials</NavLink>
          <NavLink to="/e-invites" onClick={(e) => handleNavLinkClick(e, "event-connect", "/e-invites")} className={getLinkClass} style={desktopLinkStyle}>Event Connect</NavLink>
        </div>
      </div>

      {/* END ICONS + INLINE THEME SWITCHER */}
      <div className="flex items-center gap-3 shrink-0 ml-auto">
        {/* <div className="hidden xl:block">
          <ThemeToggle />
        </div> */}

        {userSignedIn && (
          <div className="relative">
            <button
              onClick={() => {
                setIsNotificationDropdownOpen(!isNotificationDropdownOpen);
                setIsProfileDropdownOpen(false);
              }}
              className="relative w-10 h-10 flex items-center justify-center bg-gray-100 dark:bg-[#1e293b] hover:bg-gray-200 text-gray-700 dark:text-[#e2e8f0] rounded-full transition-colors"
            >
              <BellIcon className="h-6 w-6" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center">
                  {unreadCount > 9 ? "9+" : unreadCount}
                </span>
              )}
            </button>
            {isNotificationDropdownOpen && (
              <NotificationDropdown
                notifications={notifications}
                unreadCount={unreadCount}
                onMarkAsRead={markAsRead}
                onMarkAllAsRead={markAllAsRead}
                onDelete={deleteNotification}
                onClose={() => setIsNotificationDropdownOpen(false)}
              />
            )}
          </div>
        )}

        {!userSignedIn ? (
          <button
            onClick={openAuthChoiceModal}
            className="w-10 h-10 flex items-center justify-center bg-[#0B71B9] text-white rounded-full shadow-md hover:bg-[#001B44] transition-colors border border-transparent active:scale-95 duration-150"
          >
            <UsersIcon className="h-6 w-6" />
          </button>
        ) : (
          <div className="relative flex items-center gap-1">
            <button
              onClick={() => {
                setIsProfileDropdownOpen(!isProfileDropdownOpen);
                setIsNotificationDropdownOpen(false);
              }}
              className="w-10 h-10 rounded-full border-2 border-[#0B71B9] bg-[#0B71B9] text-white font-bold flex items-center justify-center shadow-lg overflow-hidden"
            >
              {userSignedIn.image || userSignedIn.photoURL || userSignedIn.avatar || userSignedIn.picture ? (
                <img
                  src={userSignedIn.image || userSignedIn.photoURL || userSignedIn.avatar || userSignedIn.picture}
                  alt="Profile"
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                  onError={(e) => {
                    e.target.style.display = "none";
                    e.target.parentElement.innerText = userSignedIn.email?.charAt(0).toUpperCase();
                  }}
                />
              ) : (
                userSignedIn.email?.charAt(0).toUpperCase()
              )}
            </button>
            <ChevronDownIcon
              className={`h-4 w-4 text-[#0B71B9] cursor-pointer transition-transform duration-200 ${isProfileDropdownOpen ? "rotate-180" : ""}`}
              onClick={() => {
                setIsProfileDropdownOpen(!isProfileDropdownOpen);
                setIsNotificationDropdownOpen(false);
              }}
            />
            {isProfileDropdownOpen && (
              <ul className="absolute right-0 top-full mt-3 w-48 bg-white dark:bg-[#1e293b] shadow-2xl rounded-xl p-2 text-[#001B44] dark:text-[#e2e8f0] z-[60] border border-gray-100 dark:border-[#334155]">
                <li>
                  <NavLink to="/user-dashboard" onClick={(e) => handleNavLinkClick(e, "Dashboard", "/user-dashboard")} className="flex items-center gap-2 p-3 hover:bg-[#0B71B9]/10 rounded-lg font-medium">
                    <Cog6ToothIcon className="h-5 w-5 text-[#0B71B9]" /> Dashboard
                  </NavLink>
                </li>
                <li>
                  <button onClick={handleLogout} className="flex items-center gap-2 w-full p-3 text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20 rounded-lg font-bold">
                    <ChatBubbleLeftRightIcon className="h-5 w-5" /> Logout
                  </button>
                </li>
              </ul>
            )}
          </div>
        )}
      </div>

      {/* MOBILE DRAWER */}
      {isMobileMenuOpen && (
        <div className="fixed inset-0 z-[100] flex">
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setIsMobileMenuOpen(false)} />
          <div className="relative bg-white dark:bg-[#0f172a] w-[80%] max-w-[300px] h-full shadow-2xl flex flex-col p-6 overflow-y-auto duration-300">
            <div className="flex justify-between items-center mb-6">
              <span className="text-xl font-bold text-[#001B44] dark:text-[#e2e8f0] font-serif">DreamVentz</span>
              {/* <div className="flex items-center gap-2">
                <ThemeToggle />
                <button className="text-3xl text-gray-400 leading-none pl-2" onClick={() => setIsMobileMenuOpen(false)}>&times;</button>
                </div> */}
              <button className="text-3xl text-gray-400 leading-none pl-2" onClick={() => setIsMobileMenuOpen(false)}>&times;</button>
            </div>

            <nav className="flex flex-col gap-1 font-serif">
              <NavLink to="/" onClick={(e) => handleNavLinkClick(e, "Home", "/")} className={({ isActive }) => `p-4 text-lg border-b border-gray-50 dark:border-[#334155] ${isActive ? "text-[#0B71B9] font-bold" : "text-[#001B44] dark:text-[#e2e8f0]"}`}>Home</NavLink>

              <div className="border-b border-gray-50 dark:border-[#334155]">
                <button className="w-full p-4 text-lg text-[#001B44] dark:text-[#e2e8f0] flex items-center justify-between" onClick={() => setIsMobilePlanningToolsOpen(!isMobilePlanningToolsOpen)}>
                  Planning Tools
                  <ChevronDownIcon className={`h-4 w-4 transform transition-transform text-[#0B71B9] ${isMobilePlanningToolsOpen ? "rotate-180" : ""}`} />
                </button>
                {isMobilePlanningToolsOpen && (
                  <div className="bg-gray-50 dark:bg-[#1e293b] rounded-xl p-3 flex flex-col gap-2 max-h-[250px] overflow-y-auto shadow-inner">
                    {planningTools.map((tool) => (
                      <NavLink key={tool.name} to={tool.path} onClick={(e) => handleNavLinkClick(e, tool.name, tool.path)} className="flex items-center gap-2 p-2 rounded-lg text-sm text-[#001B44] dark:text-[#e2e8f0] hover:bg-[#0B71B9]/10">
                        {tool.name}
                      </NavLink>
                    ))}
                  </div>
                )}
              </div>

              <NavLink to="/event-planning-services" onClick={(e) => handleNavLinkClick(e, "event-planning-services", "/event-planning-services")} className="p-4 text-lg border-b border-gray-50 dark:border-[#334155] text-[#001B44] dark:text-[#e2e8f0]">Event Packages</NavLink>
              <NavLink to="/event-venues" onClick={(e) => handleNavLinkClick(e, "event-venues", "/event-venues")} className="p-4 text-lg border-b border-gray-50 dark:border-[#334155] text-[#001B44] dark:text-[#e2e8f0]">Venues</NavLink>
              <NavLink to="/vendors" onClick={(e) => handleNavLinkClick(e, "Vendors", "/vendors")} className="p-4 text-lg border-b border-gray-50 dark:border-[#334155] text-[#001B44] dark:text-[#e2e8f0]">Vendors</NavLink>
              <NavLink to="/blogs" onClick={(e) => handleNavLinkClick(e, "Blogs", "/blogs")} className="p-4 text-lg border-b border-gray-50 dark:border-[#334155] text-[#001B44] dark:text-[#e2e8f0]">Blogs</NavLink>
              <NavLink to="/testimonials" onClick={(e) => handleNavLinkClick(e, "testimonials", "/testimonials")} className="p-4 text-lg border-b border-gray-50 dark:border-[#334155] text-[#001B44] dark:text-[#e2e8f0]">Testimonials</NavLink>
              <NavLink to="/e-invites" onClick={(e) => handleNavLinkClick(e, "event-connect", "/e-invites")} className="p-4 text-lg text-[#001B44] dark:text-[#e2e8f0]">Event Connect</NavLink>
            </nav>
          </div>
        </div>
      )}

      {/* Auth Choice Modal */}
      {showAuthChoiceModal && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center bg-black/50 px-4" onClick={closeAuthChoiceModal}>
          <div className="max-w-md w-full bg-white dark:bg-[#1e293b] rounded-3xl border border-gray-200 dark:border-[#334155] shadow-2xl p-6 relative" onClick={(e) => e.stopPropagation()}>
            <button className="absolute top-4 right-4 text-gray-500 hover:text-gray-900 dark:text-gray-400 text-2xl" onClick={closeAuthChoiceModal}>&times;</button>
            <div className="text-center">
              <h2 className="text-2xl font-bold text-[#001B44] dark:text-[#e2e8f0] mb-2">Continue as</h2>
              <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">Choose whether you are a client or a vendor before continuing.</p>
            </div>
            <div className="grid gap-4">
              <button onClick={() => handleAuthChoice("client")} className="w-full rounded-2xl bg-[#0B71B9] text-white py-3 font-semibold hover:bg-[#09588c] transition-colors shadow-sm">I am a Client</button>
              <button onClick={() => handleAuthChoice("vendor")} className="w-full rounded-2xl bg-gray-100 dark:bg-[#0f172a] text-[#001B44] dark:text-[#e2e8f0] py-3 font-semibold hover:bg-gray-200 dark:hover:bg-gray-800 transition-colors border border-gray-300 dark:border-[#334155]">I am a Vendor</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Navbar;