"use client";

import React, { useState, useEffect, useSyncExternalStore } from 'react';
import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import { appShellStyles } from '@/assets/dummyStyles';
import { useAuth } from '@/context/AuthContext';
import {
  clearIntegrationSession,
  getIntegrationSessionRaw,
  INTEGRATION_SESSION_EVENT,
  parseIntegrationSession,
} from '@/lib/integrationSession';

const AdminIcon = ({ className = "w-5 h-5" }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
    <path d="M12 3 4.5 6v5.5c0 4.5 3.2 7.8 7.5 9.5 4.3-1.7 7.5-5 7.5-9.5V6L12 3Z" />
    <path d="m9 12 2 2 4-4" />
  </svg>
);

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

const SidebarLink = ({ to, icon, children, collapsed, isActive, onNavigate }) => (
  <Link
    href={to}
    aria-label={collapsed ? children : undefined}
    title={collapsed ? children : undefined}
    className={`
      ${appShellStyles.sidebarLink}
      ${collapsed ? appShellStyles.sidebarLinkCollapsed : ""}
      ${isActive ? appShellStyles.sidebarLinkActive : appShellStyles.sidebarLinkInactive}
    `}
    onClick={onNavigate}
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

const subscribeIntegrationSession = (callback) => {
  if (typeof window === "undefined") return () => {};
  window.addEventListener(INTEGRATION_SESSION_EVENT, callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener(INTEGRATION_SESSION_EVENT, callback);
    window.removeEventListener("storage", callback);
  };
};

const getIntegrationSnapshot = () => getIntegrationSessionRaw();
const getServerIntegrationSnapshot = () => null;

const AppShell = ({ children }) => {
  const router = useRouter();
  const pathname = usePathname();
  const { signOut, user } = useAuth();
  const integrationRaw = useSyncExternalStore(
    subscribeIntegrationSession,
    getIntegrationSnapshot,
    getServerIntegrationSnapshot
  );
  const integrationSession = parseIntegrationSession(integrationRaw);
  const isFocusedHandoff = Boolean(integrationSession?.returnUrl);

  const [mobileOpen, setMobileOpen] = useState(false);

  const [collapsed, setCollapsed] = useState(() => {
    try {
      return localStorage.getItem("sidebar_collapsed") === "true";
    } catch {
      return false;
    }
  });

  const [scrolled, setScrolled] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  // Check screen size for responsive behavior
  useEffect(() => {
    const checkScreenSize = () => {
      setIsMobile(window.innerWidth < 1024);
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

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 1024) setMobileOpen(false);
    };
    const handleKeyDown = (event) => {
      if (event.key === "Escape") setMobileOpen(false);
    };
    window.addEventListener("resize", handleResize);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  // Header scroll effect
  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // logout
  const logout = async () => {
    try {
      await signOut();
    } catch {
      window.alert("Could not securely sign out. Check your connection and try again.");
      return;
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

  const isLinkActive = (to) => pathname === to || pathname.startsWith(`${to}/`);

  if (isFocusedHandoff) {
    const sourceLabel = integrationSession.source || "Hisab";
    return (
      <div className={appShellStyles.root}>
        <div className="min-h-screen flex flex-col">
          <header
            className={`${appShellStyles.header} ${
              scrolled ? appShellStyles.headerScrolled : appShellStyles.headerNotScrolled
            }`}
          >
            <div className="flex items-center gap-3 min-w-0">
              <a
                href={integrationSession.returnUrl}
                onClick={() => clearIntegrationSession()}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 shadow-sm transition hover:bg-slate-50"
              >
                <span aria-hidden="true">←</span>
                <span>
                  Back to <span className="capitalize">{sourceLabel}</span>
                </span>
              </a>
              <div className="hidden sm:flex items-center gap-2 min-w-0">
                <img
                  src="/logo.png"
                  alt="PromptToInvoice logo"
                  className="h-7 w-7 rounded-lg object-contain"
                />
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold text-slate-900">
                    Branded / AI Invoice Studio
                  </p>
                  <p className="truncate text-[11px] text-slate-500">
                    Connected from <span className="capitalize font-semibold">{sourceLabel}</span>
                  </p>
                </div>
              </div>
            </div>

            <div className={appShellStyles.userSectionDesktop}>
              <div className={appShellStyles.userInfo}>
                <div className={appShellStyles.userName}>{displayName}</div>
                <div className={appShellStyles.userEmail}>{user?.email}</div>
              </div>
              <div className={appShellStyles.userAvatarContainer}>
                <div className={appShellStyles.userAvatar}>{initials()}</div>
              </div>
            </div>
          </header>

          <main className={appShellStyles.main}>
            <div className={`${appShellStyles.mainContainer} mx-auto max-w-7xl`}>
              {children}
            </div>
          </main>
        </div>
      </div>
    );
  }

  return (
    <div className={appShellStyles.root}>
      <div className={appShellStyles.layout}>
        <aside
          className={`${appShellStyles.sidebar} ${collapsed
              ? appShellStyles.sidebarCollapsed
              : appShellStyles.sidebarExpanded
            }`}
        >
          <div className={appShellStyles.sidebarContainer}>
            <div>
              <div
                className={`${appShellStyles.logoContainer} ${collapsed ? appShellStyles.logoContainerCollapsed : ""
                  }`}
              >
                <Link href="/" className={appShellStyles.logoLink}>
                  <img src="/logo.png" alt="PromptToInvoice logo" className={appShellStyles.logoImage} />

                  {!collapsed && (
                    <div className={appShellStyles.logoTextContainer}>
                      <span className={appShellStyles.logoText}>PromptToInvoice</span>
                    </div>
                  )}
                </Link>

                {!collapsed && (
                  <button
                    type="button"
                    aria-label="Collapse sidebar"
                    onClick={toggleSidebar}
                    className={appShellStyles.collapseButton}
                  >
                    <CollapseIcon collapsed={collapsed} />
                  </button>
                )}
              </div>

              {/* for navigations */}
              <nav className={appShellStyles.nav} aria-label="Main navigation">
                <SidebarLink
                  to="/app/dashboard"
                  icon={<DashboardIcon />}
                  collapsed={collapsed}
                  isActive={isLinkActive("/app/dashboard")}
                  onNavigate={() => setMobileOpen(false)}
                >
                  Dashboard
                </SidebarLink>
                <SidebarLink
                  to="/app/invoices"
                  icon={<InvoiceIcon />}
                  collapsed={collapsed}
                  isActive={isLinkActive("/app/invoices")}
                  onNavigate={() => setMobileOpen(false)}
                >
                  Invoices
                </SidebarLink>
                <SidebarLink
                  to="/app/create-invoice"
                  icon={<CreateIcon />}
                  collapsed={collapsed}
                  isActive={isLinkActive("/app/create-invoice")}
                  onNavigate={() => setMobileOpen(false)}
                >
                  Create Invoice
                </SidebarLink>
                <SidebarLink
                  to="/app/business"
                  icon={<ProfileIcon />}
                  collapsed={collapsed}
                  isActive={isLinkActive("/app/business")}
                  onNavigate={() => setMobileOpen(false)}
                >
                  Business Profile
                </SidebarLink>
                {user?.isAdmin && (
                  <SidebarLink
                    to="/app/admin"
                    icon={<AdminIcon />}
                    collapsed={collapsed}
                    isActive={isLinkActive("/app/admin")}
                    onNavigate={() => setMobileOpen(false)}
                  >
                    Admin
                  </SidebarLink>
                )}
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
                  <button type="button" onClick={logout} className={appShellStyles.logoutButton}>
                    <LogoutIcon className={appShellStyles.logoutIcon} />
                    <span>Sign out</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    aria-label="Sign out"
                    title="Sign out"
                    onClick={logout}
                    className="w-full flex items-center justify-center p-2.5 rounded-xl text-rose-600 hover:bg-rose-50 transition"
                  >
                    <LogoutIcon className="w-5 h-5" />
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
        {mobileOpen && <div className={appShellStyles.mobileOverlay}>
          <button
            type="button"
            aria-label="Close navigation menu"
            className={appShellStyles.mobileBackdrop}
            onClick={() => setMobileOpen(false)}
          />
          <div id="mobile-navigation" className={appShellStyles.mobileSidebar}>
            <div className={appShellStyles.mobileHeader}>
              <Link href='/' className={appShellStyles.mobileLogoLink}
                onClick={() => setMobileOpen(false)}>
                <img src="/logo.png" alt='logo' className={appShellStyles.mobileLogoImage} />
                <span className={appShellStyles.mobileLogoText}>
                  PromptToInvoice
                </span>
              </Link>
              <button
                type="button"
                aria-label="Close navigation menu"
                onClick={() => setMobileOpen(false)}
                className={appShellStyles.mobileCloseButton}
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
            <nav className={appShellStyles.mobileNav} aria-label="Main navigation">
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
              {user?.isAdmin && (
                <Link
                  onClick={() => setMobileOpen(false)}
                  href="/app/admin"
                  aria-current={isLinkActive("/app/admin") ? "page" : undefined}
                  className={`${appShellStyles.mobileNavLink} ${isLinkActive("/app/admin")
                      ? appShellStyles.mobileNavLinkActive
                      : appShellStyles.mobileNavLinkInactive
                    }`}
                >
                  <AdminIcon /> Admin
                </Link>
              )}
            </nav>
            <div className={appShellStyles.mobileLogoutSection}>
              <button type="button" onClick={() => {
                setMobileOpen(false);
                logout();
              }} className={appShellStyles.mobileLogoutButton}
              >
                <LogoutIcon /> Sign out
              </button>
            </div>
          </div>
        </div>}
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
                <button
                  type="button"
                  aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
                  aria-expanded={mobileOpen}
                  aria-controls="mobile-navigation"
                  onClick={() => setMobileOpen(true)}
                  className={appShellStyles.mobileMenuButton}
                >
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
                {!isMobile && (
                  <button
                    type="button"
                    aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
                    onClick={toggleSidebar}
                    className={appShellStyles.desktopCollapseButton}
                  >
                    <CollapseIcon collapsed={collapsed} />
                  </button>
                )}
                <div className={appShellStyles.welcomeContainer}>
                  <h2 className={appShellStyles.welcomeTitle}>
                    Welcome back,{" "}
                    <span className={appShellStyles.welcomeName}>
                      {firstName()}
                    </span>
                  </h2>
                  <p className={appShellStyles.welcomeSubtitle}>
                    Manage your invoices and business profile
                  </p>
                </div>
              </div>
              <div className={appShellStyles.mobileUserAvatar}>
                <div className={appShellStyles.mobileAvatar} title={displayName}>
                  {initials()}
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

          <div className={appShellStyles.userSectionDesktop}>
           <div className={appShellStyles.userInfo}>
            <div className={appShellStyles.userName}>{displayName}</div>
            <div className={appShellStyles.userEmail}>{user?.email}</div>
           </div>

          <div className={appShellStyles.userAvatarContainer}>
          <div className={appShellStyles.userAvatar}>
           {initials()}
          </div>
          </div>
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
    </div>
  );
};

export default AppShell;
