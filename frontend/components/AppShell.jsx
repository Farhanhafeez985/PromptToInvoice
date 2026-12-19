"use client";

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter, usePathname } from 'next/navigation';
import { ChevronDown, UserCog, LogOut as LogOutIcon } from 'lucide-react';
import { appShellStyles } from '@/assets/dummyStyles';
import { useAuth } from '@/context/AuthContext';
import ProfileSettingsModal from '@/components/ProfileSettingsModal';

const AppShell = ({ children }) => {
  const router = useRouter();
  const pathname = usePathname();
  const { signOut, user } = useAuth();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [profileSettingsOpen, setProfileSettingsOpen] = useState(false);
  const profileMenuRef = useRef(null);

  const [collapsed, setCollapsed] = useState(() => {
    try {
      return localStorage.getItem("sidebar_collapsed") === "true";
    } catch {
      return false;
    }
  });

  const [scrolled, setScrolled] = useState(false);

  // Check screen size for responsive behavior
  useEffect(() => {
    const checkScreenSize = () => {
      if (window.innerWidth < 1024) setCollapsed(false);
    };
    checkScreenSize();
    window.addEventListener("resize", checkScreenSize);
    return () => window.removeEventListener("resize", checkScreenSize);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem("sidebar_collapsed", collapsed ? "true" : "false");
    } catch { }
  }, [collapsed]);

  // Lock body scroll when mobile drawer is open
  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  // Header scroll effect
  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Close the profile dropdown on outside click / Escape
  useEffect(() => {
    if (!profileOpen) return;
    const handleOutside = (event) => {
      if (profileMenuRef.current && !profileMenuRef.current.contains(event.target)) {
        setProfileOpen(false);
      }
    };
    const handleEscape = (event) => {
      if (event.key === "Escape") setProfileOpen(false);
    };
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [profileOpen]);

  // logout
  const logout = async () => {
    try {
      await signOut();
    } catch (error) {
      console.warn('Signout error:', error);
    }
    router.push('/');
  };

  // toggle sidebar
  const toggleSidebar = () => setCollapsed(!collapsed);

  //  display name helper
  const displayName = (() => {
    if (!user) return "User";
    const name = user.name || "";
    return name.trim() || (user.email || "").split?.("@")?.[0] || "User";
  })();

  const firstName = () => {
    const parts = displayName.split(" ").filter(Boolean);
    return parts.length ? parts[0] : displayName;
  };

  const initials = () => {
    const parts = displayName.split(" ").filter(Boolean);
    if (parts.length === 1) return parts[0].charAt(0).toUpperCase();
    return (
      parts[0].charAt(0) + parts[parts.length - 1].charAt(0)
    ).toUpperCase();
  };

  // Icons
  const DashboardIcon = ({ className = "w-5 h-5" }) => (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
      <polyline points="9 22 9 12 15 12 15 22" />
    </svg>
  );

  const InvoiceIcon = ({ className = "w-5 h-5" }) => (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
      <polyline points="14 2 14 8 20 8" />
      <line x1="16" y1="13" x2="8" y2="13" />
      <line x1="16" y1="17" x2="8" y2="17" />
      <polyline points="10 9 9 9 8 9" />
    </svg>
  );

  const CreateIcon = ({ className = "w-5 h-5" }) => (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <circle cx="12" cy="12" r="10" />
      <line x1="12" y1="8" x2="12" y2="16" />
      <line x1="8" y1="12" x2="16" y2="12" />
    </svg>
  );

  const ProfileIcon = ({ className = "w-5 h-5" }) => (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
      <circle cx="12" cy="7" r="4" />
    </svg>
  );

  const LogoutIcon = ({ className = "w-5 h-5" }) => (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
      <polyline points="16 17 21 12 16 7" />
      <line x1="21" y1="12" x2="9" y2="12" />
    </svg>
  );

  const CollapseIcon = ({ className = "w-4 h-4", collapsed }) => (
    <svg
      className={`${className} transition-transform duration-300 ${collapsed ? "rotate-180" : ""}`}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
    >
      <path strokeLinecap="round" strokeLinejoin="round" d="M11 19l-7-7 7-7m8 14l-7-7 7-7" />
    </svg>
  );

  const isLinkActive = (to) => pathname === to || pathname.startsWith(`${to}/`);

  const SidebarLink = ({ to, icon, children }) => {
    const isActive = isLinkActive(to);
    return (
      <Link
        href={to}
        className={`
          ${appShellStyles.sidebarLink}
          ${collapsed ? appShellStyles.sidebarLinkCollapsed : ""}
          ${isActive ? appShellStyles.sidebarLinkActive : appShellStyles.sidebarLinkInactive}
        `}
        onClick={() => setMobileOpen(false)}
      >
        <div
          className={`${appShellStyles.sidebarIcon} ${isActive
              ? appShellStyles.sidebarIconActive
              : appShellStyles.sidebarIconInactive
            }`}
        >
          {icon}
        </div>
        {!collapsed && (
          <span className={appShellStyles.sidebarText}>{children}</span>
        )}
        {!collapsed && isActive && (
          <div className={appShellStyles.sidebarActiveIndicator} />
        )}
      </Link>
    );
  };

  return (
    <div className={appShellStyles.root}>
      <div className={appShellStyles.layout}>
        <aside
          className={`${appShellStyles.sidebar} ${collapsed
              ? appShellStyles.sidebarCollapsed
              : appShellStyles.sidebarExpanded
            }`}
        >
          <div className={appShellStyles.sidebarGradient}></div>

          <div
            className={appShellStyles.sidebarContainer}
            style={collapsed ? { paddingLeft: 8, paddingRight: 8 } : undefined}
          >
            <div>
              <div
                className={`${appShellStyles.logoContainer} ${collapsed ? appShellStyles.logoContainerCollapsed : ""
                  }`}
              >
                <Link href="/" className={appShellStyles.logoLink}>
                  <div className="relative">
                    <Image src="/logo.png" alt="logo" width={256} height={256} priority className={appShellStyles.logoImage} />
                    <div className="absolute inset-0 rounded-lg blur-sm group-hover:blur-md transition-all duration-300" />
                  </div>

                  {!collapsed && (
                    <div className={appShellStyles.logoTextContainer}>
                      <span className={appShellStyles.logoText}>PromptToInvoice</span>
                      <div className={appShellStyles.logoUnderline}></div>
                    </div>
                  )}
                </Link>
              </div>

              {/* for navigations */}
              <nav className={appShellStyles.nav}>
                <SidebarLink to="/app/dashboard" icon={<DashboardIcon />}>
                  Dashboard
                </SidebarLink>
                <SidebarLink to="/app/invoices" icon={<InvoiceIcon />}>
                  Invoices
                </SidebarLink>
                <SidebarLink to="/app/create-invoice" icon={<CreateIcon />}>
                  Create Invoice
                </SidebarLink>
                <SidebarLink to="/app/business" icon={<ProfileIcon />}>
                  Business Profile
                </SidebarLink>
              </nav>
            </div>
            <div className={appShellStyles.userSection}>
              <div
                className={`${appShellStyles.userDivider} ${collapsed
                    ? appShellStyles.userDividerCollapsed
                    : appShellStyles.userDividerExpanded
                  }`}
              >
                {!collapsed ? (
                  <button onClick={logout} className={appShellStyles.logoutButton}>
                    <LogoutIcon className={appShellStyles.logoutIcon} />
                    <span>Logout</span>
                  </button>
                ) : (
                  <button
                    onClick={logout}
                    title="Logout"
                    aria-label="Logout"
                    className='mx-auto flex h-12 w-12 shrink-0 items-center justify-center
                    rounded-xl text-red-600 hover:bg-red-50 hover:shadow-md transition-all
                     duration-300'
                  >
                    <LogoutIcon className='h-5 w-5 shrink-0 hover:scale-110 transition-transform' />
                  </button>
                )}

                <div className={appShellStyles.collapseSection}>
                  <button onClick={toggleSidebar} className={`${appShellStyles.collapseButtonInner} ${collapsed ? appShellStyles.collapseButtonCollapsed : ""
                    }`}
                  >
                    {!collapsed && (
                      <span>{collapsed ? "Expand" : "Collapse"}</span>
                    )}
                    <CollapseIcon collapsed={collapsed} />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </aside>
        {/* mobile view */}
        {mobileOpen && (
        <div className={appShellStyles.mobileOverlay}>
          <div
            className={appShellStyles.mobileBackdrop}
            onClick={() => setMobileOpen(false)}
          />
          <div className={appShellStyles.mobileSidebar}>
            <div className={appShellStyles.mobileHeader}>
              <Link href='/' className={appShellStyles.mobileLogoLink}
                onClick={() => setMobileOpen(false)}>
                <Image src="/logo.png" alt='logo' width={256} height={256} className={appShellStyles.mobileLogoImage} />
                <span className={appShellStyles.mobileLogoText}>
                  PromptToInvoice
                </span>
              </Link>
              <button onClick={() => setMobileOpen(false)} className={appShellStyles.mobileCloseButton}
              >
                <svg
                  className={appShellStyles.mobileCloseIcon}
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* navigations */}
            <nav className={appShellStyles.mobileNav}>
              <Link
                onClick={() => setMobileOpen(false)}
                href="/app/dashboard"
                className={`${appShellStyles.mobileNavLink} ${isLinkActive("/app/dashboard")
                    ? appShellStyles.mobileNavLinkActive
                    : appShellStyles.mobileNavLinkInactive
                  }`}
              >
                {" "}
                <DashboardIcon /> Dashboard
              </Link>
              <Link
                onClick={() => setMobileOpen(false)}
                href="/app/invoices"
                className={`${appShellStyles.mobileNavLink} ${isLinkActive("/app/invoices")
                    ? appShellStyles.mobileNavLinkActive
                    : appShellStyles.mobileNavLinkInactive
                  }`}
              >
                {" "}
                <InvoiceIcon /> Invoices
              </Link>
              <Link
                onClick={() => setMobileOpen(false)}
                href="/app/create-invoice"
                className={`${appShellStyles.mobileNavLink} ${isLinkActive("/app/create-invoice")
                    ? appShellStyles.mobileNavLinkActive
                    : appShellStyles.mobileNavLinkInactive
                  }`}
              >
                {" "}
                <CreateIcon /> Create Invoice
              </Link>
              <Link
                onClick={() => setMobileOpen(false)}
                href="/app/business"
                className={`${appShellStyles.mobileNavLink} ${isLinkActive("/app/business")
                    ? appShellStyles.mobileNavLinkActive
                    : appShellStyles.mobileNavLinkInactive
                  }`}
              >
                {" "}
                <ProfileIcon /> Business Profile
              </Link>
            </nav>
            <div className={appShellStyles.mobileLogoutSection}>
              <button
                onClick={() => {
                  setMobileOpen(false);
                  setProfileSettingsOpen(true);
                }}
                className="w-full flex items-center gap-3 px-3 py-3 rounded-xl text-sm font-medium text-gray-700 hover:bg-blue-50 transition-all duration-300"
              >
                <UserCog className="w-5 h-5" /> Profile Settings
              </button>
              <button onClick={() => {
                setMobileOpen(false);
                logout();
              }} className={appShellStyles.mobileLogoutButton}
              >
                <LogoutIcon /> Logout
              </button>
            </div>
          </div>
        </div>
        )}
        {/* )} */}
        {/* Main Content  Navbar*/}
        <div className='flex-1 min-w-0' style={{
          position: "relative",
          zIndex: "20",
        }}>
          <header className={`${appShellStyles.header} ${scrolled ? appShellStyles.headerScrolled
              : appShellStyles.headerNotScrolled
            }`}
          >
            <div className={appShellStyles.headerTopSection}>
              <div className={appShellStyles.headerContent}>
                <button onClick={() => setMobileOpen(true)} className={appShellStyles.mobileMenuButton}>
                  <svg
                    className={appShellStyles.mobileMenuIcon}
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <path d="M4 6h16M4 12h16M4 18h16" />
                  </svg>
                </button>
                <div className={appShellStyles.welcomeContainer}>
                  <h2 className={appShellStyles.welcomeTitle}>
                    Welcome back,{""}
                    <span className={appShellStyles.welcomeName}>
                      {firstName()}
                    </span>
                  </h2>
                  <p className={appShellStyles.welcomeSubtitle}>
                      Ready to create invoice
                  </p>
                </div>
              </div>
            </div>

            <div className={appShellStyles.headerActions}>
          <button onClick={()=> router.push("/app/create-invoice")}
            className={appShellStyles.ctaButton}>
        <CreateIcon className={appShellStyles.ctaIcon}/>
         <span className='hidden xs:inline'>Create Invoice</span>
         <span className='xs:hidden'>Create</span>
          </button>

          <div ref={profileMenuRef} className={`${appShellStyles.userSectionDesktop} relative`}>
            <button
              type="button"
              onClick={() => setProfileOpen((open) => !open)}
              className="flex items-center gap-3 rounded-2xl px-2 py-1.5 text-left transition hover:bg-gray-50"
              aria-haspopup="menu"
              aria-expanded={profileOpen}
              aria-label="Open profile menu"
            >
              <div className={appShellStyles.userInfo}>
                <div className={appShellStyles.userName}>{displayName}</div>
                <div className={appShellStyles.userEmail}>{user?.email}</div>
              </div>

              <div className={appShellStyles.userAvatarContainer}>
                <div className={appShellStyles.userAvatar}>
                  {initials()}
                  <div className={appShellStyles.userAvatarBorder} />
                </div>
                <div className={appShellStyles.userStatus}></div>
              </div>
              <ChevronDown
                className={`h-4 w-4 shrink-0 text-gray-400 transition-transform ${profileOpen ? "rotate-180" : ""}`}
              />
            </button>

            {profileOpen && (
              <div
                role="menu"
                className="absolute right-0 top-full z-50 mt-2 w-64 overflow-hidden rounded-2xl border border-gray-200 bg-white p-1.5 shadow-xl shadow-gray-900/10"
              >
                <div className="border-b border-gray-100 px-3 py-2">
                  <p className="truncate text-sm font-semibold text-gray-900">{displayName}</p>
                  <p className="truncate text-xs text-gray-500">{user?.email}</p>
                </div>
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setProfileOpen(false);
                    setProfileSettingsOpen(true);
                  }}
                  className="mt-1 flex w-full items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium text-gray-700 transition hover:bg-blue-50 hover:text-blue-700"
                >
                  <UserCog className="h-4 w-4" /> Profile settings
                </button>
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setProfileOpen(false);
                    logout();
                  }}
                  className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium text-red-600 transition hover:bg-red-50"
                >
                  <LogOutIcon className="h-4 w-4" /> Logout
                </button>
              </div>
            )}
          </div>
            </div>
          </header>

          <main className={appShellStyles.main}>
           <div className={appShellStyles.mainContainer}>
             {children}
           </div>
          </main>
        </div>
      </div>
      <ProfileSettingsModal
        open={profileSettingsOpen}
        onClose={() => setProfileSettingsOpen(false)}
      />
    </div>
  );
};

export default AppShell;
