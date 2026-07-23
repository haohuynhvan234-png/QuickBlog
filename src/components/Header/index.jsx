import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Moon, Sun, User, Plus } from "lucide-react";
import { clearStoredAuth } from "@/components/services/authService";

const Header = ({ isDarkMode, toggleDarkMode }) => {
  const [isLoggedIn, setIsLoggedIn] = useState(
    () => !!localStorage.getItem("token"),
  );
  const [showDropdown, setShowDropdown] = useState(false);
  const [currentUser, setCurrentUser] = useState(() => {
    const userStr = localStorage.getItem("user");
    if (!userStr) return null;
    try {
      return JSON.parse(userStr);
    } catch (e) {
      return null;
    }
  });

  useEffect(() => {
    const syncAuthState = () => {
      setIsLoggedIn(!!localStorage.getItem("token"));
      const userStr = localStorage.getItem("user");
      if (!userStr) {
        setCurrentUser(null);
        return;
      }
      try {
        setCurrentUser(JSON.parse(userStr));
      } catch (e) {
        setCurrentUser(null);
      }
    };

    syncAuthState();
    window.addEventListener("storage", syncAuthState);
    return () => window.removeEventListener("storage", syncAuthState);
  }, []);

  const handleLogout = () => {
    clearStoredAuth();
    setIsLoggedIn(false);
    setCurrentUser(null);
    setShowDropdown(false);
    window.location.href = "/login";
  };

  const logoBase64 =
    "data:image/png;base64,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";

  return (
    <header className="sticky top-0 z-30 border-b border-transparent bg-white/90 backdrop-blur dark:bg-slate-950/90">
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-3 sm:h-24 sm:px-6">
        <Link
          className="flex items-center"
          aria-label="QuickBlog home"
          to="/home"
          onClick={() => setShowDropdown(false)}
        >
          <img
            alt="QuickBlog"
            className="h-10 w-auto sm:h-12"
            src={logoBase64}
          />
        </Link>
        <div className="flex items-center gap-2 sm:gap-5">
          {isLoggedIn && (
            <Link
              className="inline-flex items-center justify-center gap-2 whitespace-nowrap transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 disabled:pointer-events-none disabled:opacity-60 bg-indigo-600 text-white shadow-sm hover:bg-indigo-700 h-8 rounded-md px-3 text-xs font-bold sm:h-9 sm:text-sm"
              to="/create"
              onClick={() => setShowDropdown(false)}
            >
              <Plus className="h-4 w-4" />
              Create Blog
            </Link>
          )}
          <button
            onClick={toggleDarkMode}
            className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 disabled:pointer-events-none disabled:opacity-60 dark:hover:bg-slate-800 h-9 w-9 text-slate-950 hover:bg-transparent dark:text-slate-50 sm:h-11 sm:w-11"
            aria-label="Toggle dark mode"
          >
            {isDarkMode ? (
              <Sun className="h-5 w-5" />
            ) : (
              <Moon className="h-5 w-5" />
            )}
          </button>

          <div className="relative">
            <button
              onClick={() => setShowDropdown(!showDropdown)}
              className="inline-flex items-center justify-center gap-2 whitespace-nowrap text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 disabled:pointer-events-none disabled:opacity-60 border border-slate-200 bg-white text-slate-900 shadow-sm hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:hover:bg-slate-900 h-9 w-9 rounded-lg sm:h-11 sm:w-[3.25rem]"
              aria-label="Open user menu"
              type="button"
            >
              <User className="h-5 w-5" />
            </button>

            {showDropdown && (
              <div className="absolute right-0 mt-2 z-50 w-44 rounded-lg border border-slate-100 bg-white p-1.5 shadow-lg shadow-slate-900/10 dark:border-slate-800 dark:bg-slate-900">
                {/* Nếu đã đăng nhập thì hiển thị My posts và logout còn không thì hiển thị Sign in và Sign up */}
                {isLoggedIn ? (
                  <>
                    <Link
                      role="menuitem"
                      className="flex h-9 items-center gap-3 rounded-md px-2.5 text-sm font-normal text-slate-950 outline-none transition hover:bg-slate-50 dark:text-slate-100 dark:hover:bg-slate-800 sm:hidden"
                      to="/create"
                      onClick={() => setShowDropdown(false)}
                    >
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="24"
                        height="24"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="lucide lucide-square-pen h-3.5 w-3.5 shrink-0 text-slate-500 dark:text-slate-400"
                        aria-hidden="true"
                      >
                        <path d="M12 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                        <path d="M18.375 2.625a1 1 0 0 1 3 3l-9.013 9.014a2 2 0 0 1-.853.505l-2.873.84a.5.5 0 0 1-.62-.62l.84-2.873a2 2 0 0 1 .506-.852z"></path>
                      </svg>
                      Create Blog
                    </Link>
                    <Link
                      role="menuitem"
                      className="flex h-9 items-center gap-3 rounded-md px-2.5 text-sm font-normal text-slate-950 outline-none transition hover:bg-slate-50 dark:text-slate-100 dark:hover:bg-slate-800"
                      to="/mypost"
                      onClick={() => setShowDropdown(false)}
                    >
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="24"
                        height="24"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="lucide lucide-clipboard-list h-3.5 w-3.5 shrink-0 text-slate-500 dark:text-slate-400"
                        aria-hidden="true"
                      >
                        <rect
                          width="8"
                          height="4"
                          x="8"
                          y="2"
                          rx="1"
                          ry="1"
                        ></rect>
                        <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"></path>
                        <path d="M12 11h4"></path>
                        <path d="M12 16h4"></path>
                        <path d="M8 11h.01"></path>
                        <path d="M8 16h.01"></path>
                      </svg>
                      My Posts
                    </Link>
                    {currentUser?.role === "admin" && (
                      <Link
                        role="menuitem"
                        className="flex h-9 items-center gap-3 rounded-md px-2.5 text-sm font-normal text-slate-950 outline-none transition hover:bg-slate-50 dark:text-slate-100 dark:hover:bg-slate-800"
                        to="/user-management"
                        onClick={() => setShowDropdown(false)}
                      >
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          width="24"
                          height="24"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          className="lucide lucide-users h-3.5 w-3.5 shrink-0 text-slate-500 dark:text-slate-400"
                          aria-hidden="true"
                        >
                          <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"></path>
                          <circle cx="9" cy="7" r="4"></circle>
                          <path d="M22 21v-2a4 4 0 0 0-3-3.87"></path>
                          <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
                        </svg>
                        User Management
                      </Link>
                    )}
                    <button
                      role="menuitem"
                      onClick={handleLogout}
                      className="flex h-9 w-full items-center gap-3 rounded-md px-2.5 text-sm font-normal text-slate-950 outline-none transition hover:bg-slate-50 dark:text-slate-100 dark:hover:bg-slate-800 text-left"
                    >
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="24"
                        height="24"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="lucide lucide-log-out h-3.5 w-3.5 shrink-0 text-slate-500 dark:text-slate-400"
                        aria-hidden="true"
                      >
                        <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path>
                        <polyline points="16 17 21 12 16 7"></polyline>
                        <line x1="21" y1="12" x2="9" y2="12"></line>
                      </svg>
                      Logout
                    </button>
                  </>
                ) : (
                  <>
                    <Link
                      role="menuitem"
                      className="flex h-9 items-center gap-3 rounded-md px-2.5 text-sm font-normal text-slate-950 outline-none transition hover:bg-slate-50 dark:text-slate-100 dark:hover:bg-slate-800"
                      to="/login"
                      onClick={() => setShowDropdown(false)}
                    >
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="24"
                        height="24"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="lucide lucide-log-in h-3.5 w-3.5 shrink-0 text-slate-500 dark:text-slate-400"
                        aria-hidden="true"
                      >
                        <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"></path>
                        <polyline points="10 17 15 12 10 7"></polyline>
                        <line x1="15" y1="12" x2="3" y2="12"></line>
                      </svg>
                      Sign In
                    </Link>
                    <Link
                      role="menuitem"
                      className="flex h-9 items-center gap-3 rounded-md px-2.5 text-sm font-normal text-slate-950 outline-none transition hover:bg-slate-50 dark:text-slate-100 dark:hover:bg-slate-800"
                      to="/signup"
                      onClick={() => setShowDropdown(false)}
                    >
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="24"
                        height="24"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="lucide lucide-user h-3.5 w-3.5 shrink-0 text-slate-500 dark:text-slate-400"
                        aria-hidden="true"
                      >
                        <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"></path>
                        <circle cx="12" cy="7" r="4"></circle>
                      </svg>
                      Sign Up
                    </Link>
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
