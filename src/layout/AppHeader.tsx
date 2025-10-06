import { useState } from "react";
import { Link } from "react-router-dom";
import { useSidebar } from "../context/SidebarContext";
import { ThemeToggleButton } from "../components/common/ThemeToggleButton";
import UserDropdown from "../components/header/UserDropdown";

const AppHeader: React.FC = () => {
  const { isMobileOpen, toggleSidebar, toggleMobileSidebar } = useSidebar();
  const [menuOpen, setMenuOpen] = useState(false); // mobile dropdown toggle

  const handleSidebarToggle = () => {
    if (window.innerWidth >= 1024) toggleSidebar();
    else toggleMobileSidebar();
  };

  return (
    <header className="sticky top-0 z-[9999] w-full bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800">
      <div className="flex items-center justify-between px-3 py-3 lg:px-6 lg:py-4">
        {/* Left: sidebar toggle + mobile logo */}
        <div className="flex items-center gap-3">
          <button
            onClick={handleSidebarToggle}
            aria-label="Toggle Sidebar"
            className="lg:h-11 lg:w-11 h-10 w-10 inline-flex items-center justify-center rounded-lg border border-gray-200 dark:border-gray-800 text-gray-600 dark:text-gray-300"
          >
            {isMobileOpen ? (
              // Close icon
              <svg width="22" height="22" viewBox="0 0 24 24" className="opacity-80">
                <path
                  d="M6.225 6.225a1.1 1.1 0 0 1 1.556 0L12 10.444l4.219-4.219a1.1 1.1 0 0 1 1.556 1.556L13.556 12l4.219 4.219a1.1 1.1 0 1 1-1.556 1.556L12 13.556l-4.219 4.219a1.1 1.1 0 1 1-1.556-1.556L10.444 12 6.225 7.781a1.1 1.1 0 0 1 0-1.556Z"
                  fill="currentColor"
                />
              </svg>
            ) : (
              // Hamburger icon
              <svg width="20" height="20" viewBox="0 0 16 12" className="opacity-80">
                <path
                  d="M1.333 0.25h13.333a.75.75 0 0 1 0 1.5H1.333a.75.75 0 1 1 0-1.5Zm0 10h13.333a.75.75 0 0 1 0 1.5H1.333a.75.75 0 1 1 0-1.5Zm0-5h6.667a.75.75 0 1 1 0 1.5H1.333a.75.75 0 1 1 0-1.5Z"
                  fill="currentColor"
                />
              </svg>
            )}
          </button>

          {/* Brand (mobile only) */}
          <Link to="/" className="lg:hidden">
            <img
              src="/images/logo/logo.svg"
              alt="VMPS"
              className="block dark:hidden h-7"
            />
            <img
              src="/images/logo/logo-dark.svg"
              alt="VMPS"
              className="hidden dark:block h-7"
            />
          </Link>
        </div>

        {/* Right: Theme + User */}
        <div className="flex items-center gap-2">
          {/* Mobile toggle */}
          <button
            onClick={() => setMenuOpen((s) => !s)}
            className="lg:hidden inline-flex items-center justify-center h-10 w-10 rounded-lg text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800"
            aria-label="Toggle Header Menu"
          >
            <svg width="22" height="22" viewBox="0 0 24 24">
              <path
                d="M6 10.5a1.5 1.5 0 1 1-.001 3A1.5 1.5 0 0 1 6 10.5Zm6 0a1.5 1.5 0 1 1-.001 3A1.5 1.5 0 0 1 12 10.5Zm6 0a1.5 1.5 0 1 1-.001 3A1.5 1.5 0 0 1 18 10.5Z"
                fill="currentColor"
              />
            </svg>
          </button>

          {/* Desktop actions */}
          <div className="hidden lg:flex items-center gap-2">
            <ThemeToggleButton />
            <UserDropdown />
          </div>
        </div>
      </div>

      {/* Mobile dropdown */}
      {menuOpen && (
        <div className="lg:hidden px-3 pb-3">
          <div className="flex items-center justify-end gap-2">
            <ThemeToggleButton />
            <UserDropdown />
          </div>
        </div>
      )}
    </header>
  );
};

export default AppHeader;
