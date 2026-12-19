import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Link, NavLink, useLocation } from "react-router-dom";
import Logo from "@/Components/Logo";
import { servicesNav } from "@/Data/services";

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileServicesOpen, setMobileServicesOpen] = useState(true);
  const [desktopServicesOpen, setDesktopServicesOpen] = useState(false);
  const location = useLocation();
  const menuButtonRef = useRef<HTMLButtonElement | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const drawerPanelRef = useRef<HTMLDivElement | null>(null);
  const drawerScrollRef = useRef<HTMLElement | null>(null);
  const desktopDropdownRef = useRef<HTMLDivElement | null>(null);
  const wasMobileOpenRef = useRef(false);

  const closeMenu = useCallback(() => {
    setMobileOpen(false);
  }, []);

  const toggleMenu = useCallback(() => {
    setMobileOpen((prev) => !prev);
  }, []);

  useEffect(() => {
    const onScroll = () => {
      const next = window.scrollY > 24;
      setScrolled((prev) => (prev === next ? prev : next));
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
    setDesktopServicesOpen(false);
  }, [location.pathname]);

  // Auto-close mobile drawer if viewport grows to desktop breakpoint (>= 1024px)
  useEffect(() => {
    if (typeof window === "undefined") return;
    const lgQuery = window.matchMedia("(min-width: 1024px)");
    const handleBreakpointChange = (e: MediaQueryListEvent) => {
      if (e.matches) {
        setMobileOpen(false);
      }
    };
    lgQuery.addEventListener("change", handleBreakpointChange);
    return () => lgQuery.removeEventListener("change", handleBreakpointChange);
  }, []);

  // Background scroll lock, scroll reset, Escape handling, and focus trap while drawer is open
  useEffect(() => {
    if (!mobileOpen) {
      if (wasMobileOpenRef.current) {
        wasMobileOpenRef.current = false;
        menuButtonRef.current?.focus();
      }
      return;
    }

    wasMobileOpenRef.current = true;
    const prevBodyOverflow = document.body.style.overflow;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    const prevBodyOverscroll = document.body.style.overscrollBehavior;
    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";
    document.body.style.overscrollBehavior = "none";

    if (drawerScrollRef.current) {
      drawerScrollRef.current.scrollTop = 0;
    }

    const frameId = window.requestAnimationFrame(() => {
      closeButtonRef.current?.focus();
    });

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        setMobileOpen(false);
        return;
      }

      if (e.key === "Tab" && drawerPanelRef.current) {
        const focusables = Array.from(
          drawerPanelRef.current.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)
        ).filter((el) => el.offsetParent !== null);

        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];

        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      window.cancelAnimationFrame(frameId);
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = prevBodyOverflow;
      document.documentElement.style.overflow = prevHtmlOverflow;
      document.body.style.overscrollBehavior = prevBodyOverscroll;
    };
  }, [mobileOpen]);

  // Close desktop Services dropdown on outside click or Escape
  useEffect(() => {
    if (!desktopServicesOpen) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (
        desktopDropdownRef.current &&
        !desktopDropdownRef.current.contains(e.target as Node)
      ) {
        setDesktopServicesOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setDesktopServicesOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [desktopServicesOpen]);

  const headerHeight = scrolled
    ? "h-[64px] sm:h-[72px] lg:h-20"
    : "h-[68px] sm:h-[76px] lg:h-24";
  const servicesActive = location.pathname.startsWith("/services");

  const mobileDrawer =
    typeof document !== "undefined"
      ? createPortal(
          <div
            id="lsl-mobile-drawer"
            role="dialog"
            aria-modal="true"
            aria-label="Mobile navigation menu"
            aria-hidden={!mobileOpen}
            className={`fixed inset-0 z-[999] isolate lg:hidden transition-[visibility] duration-200 ${
              mobileOpen ? "visible pointer-events-auto" : "invisible pointer-events-none"
            }`}
          >
            {/* Dimmed backdrop — touch-none prevents background swipe rubber-banding */}
            <div
              onClick={closeMenu}
              aria-hidden="true"
              className={`absolute inset-0 z-10 touch-none bg-primary-950/60 backdrop-blur-[2px] transition-opacity duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none ${
                mobileOpen ? "opacity-100" : "opacity-0"
              }`}
            />

            {/* Slide-over drawer panel — h-full tracks visual viewport cleanly on all mobile browsers */}
            <div
              ref={drawerPanelRef}
              className={`relative z-20 ml-auto flex h-full w-full max-w-[340px] flex-col bg-background-50 shadow-2xl will-change-transform transition-transform duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none ${
                mobileOpen ? "translate-x-0" : "translate-x-full"
              }`}
            >
              {/* Drawer top bar with official LSL logo & accessible close button */}
              <div className="flex shrink-0 items-center justify-between gap-3 border-b border-primary-800 bg-primary-950 px-4 py-3.5">
                <Logo drawer onNavigate={closeMenu} />
                <button
                  ref={closeButtonRef}
                  type="button"
                  onClick={closeMenu}
                  tabIndex={mobileOpen ? 0 : -1}
                  className="inline-flex h-11 w-11 shrink-0 touch-manipulation items-center justify-center rounded-md border border-primary-700/70 bg-primary-900/60 text-foreground-50 transition-colors hover:border-accent-400 hover:bg-primary-800 hover:text-accent-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-400"
                  aria-label="Close navigation menu"
                >
                  <i className="ri-close-line text-2xl leading-none" aria-hidden />
                </button>
              </div>

              {/* Independently scrollable navigation body with min-h-0 flex fix for Safari/small screens */}
              <nav
                ref={drawerScrollRef}
                aria-label="Mobile navigation"
                className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-3 py-3 [-webkit-overflow-scrolling:touch]"
              >
                <ul className="space-y-1">
                  <li>
                    <MobileLink to="/" exact onNavigate={closeMenu} tabIndex={mobileOpen ? 0 : -1}>
                      Home
                    </MobileLink>
                  </li>
                  <li>
                    <MobileLink to="/about-us" onNavigate={closeMenu} tabIndex={mobileOpen ? 0 : -1}>
                      About Us
                    </MobileLink>
                  </li>

                  {/* Services group — expanded by default so all 11 service links are immediately visible */}
                  <li className="pt-0.5">
                    <div
                      className={`flex items-center justify-between gap-1 rounded-md ${
                        servicesActive ? "bg-primary-50" : ""
                      }`}
                    >
                      <Link
                        to="/services"
                        onClick={closeMenu}
                        tabIndex={mobileOpen ? 0 : -1}
                        className={`flex min-h-[44px] flex-1 touch-manipulation items-center rounded-l-md px-3 py-2.5 text-[15px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 ${
                          servicesActive
                            ? "text-primary-700"
                            : "text-foreground-900 hover:bg-background-100 hover:text-primary-700"
                        }`}
                      >
                        Services
                      </Link>
                      <button
                        type="button"
                        onClick={() => setMobileServicesOpen((v) => !v)}
                        tabIndex={mobileOpen ? 0 : -1}
                        aria-expanded={mobileServicesOpen}
                        aria-controls="lsl-mobile-services-list"
                        aria-label={mobileServicesOpen ? "Collapse services list" : "Expand services list"}
                        className="inline-flex h-11 w-11 shrink-0 touch-manipulation items-center justify-center rounded-md text-foreground-700 transition-colors hover:bg-background-100 hover:text-primary-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500"
                      >
                        <i
                          className={`ri-arrow-down-s-line text-xl transition-transform duration-150 ${
                            mobileServicesOpen ? "rotate-180 text-primary-700" : ""
                          }`}
                          aria-hidden
                        />
                      </button>
                    </div>

                    {mobileServicesOpen && (
                      <ul
                        id="lsl-mobile-services-list"
                        className="mt-1 ml-3 space-y-0.5 border-l-2 border-accent-300 pl-2.5"
                      >
                        {servicesNav.map((service) => {
                          const servicePath = `/services/${service.slug}`;
                          const isCurrent = location.pathname === servicePath;
                          return (
                            <li key={service.slug}>
                              <Link
                                to={servicePath}
                                onClick={closeMenu}
                                tabIndex={mobileOpen ? 0 : -1}
                                className={`flex min-h-[44px] touch-manipulation items-center rounded-md px-3 py-2 text-sm leading-snug transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 ${
                                  isCurrent
                                    ? "bg-primary-50 font-semibold text-primary-700"
                                    : "font-medium text-foreground-700 hover:bg-primary-50/70 hover:text-primary-700"
                                }`}
                              >
                                {service.label}
                              </Link>
                            </li>
                          );
                        })}
                      </ul>
                    )}
                  </li>

                  <li>
                    <MobileLink to="/track-order" onNavigate={closeMenu} tabIndex={mobileOpen ? 0 : -1}>
                      Track Order
                    </MobileLink>
                  </li>
                  <li>
                    <MobileLink to="/contact" onNavigate={closeMenu} tabIndex={mobileOpen ? 0 : -1}>
                      Contact Us
                    </MobileLink>
                  </li>
                </ul>
              </nav>

              {/* Drawer bottom action */}
              <div className="shrink-0 border-t border-background-200 bg-background-100/80 px-4 pt-3 pb-[max(1rem,env(safe-area-inset-bottom))]">
                <Link
                  to="/contact"
                  onClick={closeMenu}
                  tabIndex={mobileOpen ? 0 : -1}
                  className="flex min-h-[48px] w-full touch-manipulation items-center justify-center gap-2 rounded-md bg-primary-600 px-5 py-3 text-sm font-semibold text-background-50 transition-colors hover:bg-primary-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:ring-offset-2"
                >
                  Get a Quote
                  <i className="ri-arrow-right-line" aria-hidden />
                </Link>
              </div>
            </div>
          </div>,
          document.body
        )
      : null;

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-colors duration-200 ${
          scrolled
            ? "bg-background-50/95 shadow-card backdrop-blur"
            : "bg-background-50/80 backdrop-blur"
        }`}
      >
        <div
          className={`mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 md:px-6 lg:gap-8 ${headerHeight}`}
        >
          <div className="flex min-w-0 shrink-0 items-center">
            <Logo compact={scrolled} />
          </div>

          <nav className="hidden items-center gap-1 lg:flex" aria-label="Main navigation">
            <NavItem to="/">Home</NavItem>
            <NavItem to="/about-us">About Us</NavItem>

            <div
              ref={desktopDropdownRef}
              className="relative"
              onMouseEnter={() => setDesktopServicesOpen(true)}
              onMouseLeave={() => setDesktopServicesOpen(false)}
            >
              <button
                type="button"
                onClick={() => setDesktopServicesOpen((v) => !v)}
                className={`flex items-center gap-1 whitespace-nowrap rounded-md px-3 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 ${
                  servicesActive
                    ? "text-primary-700"
                    : "text-foreground-700 hover:text-primary-700"
                }`}
                aria-expanded={desktopServicesOpen}
                aria-haspopup="true"
              >
                Services
                <i
                  className={`ri-arrow-down-s-line text-base transition-transform duration-150 ${
                    desktopServicesOpen ? "rotate-180" : ""
                  }`}
                  aria-hidden
                />
              </button>
              <div
                className={`absolute left-0 top-full w-72 pt-2 transition-[opacity,transform,visibility] duration-150 ${
                  desktopServicesOpen
                    ? "visible translate-y-0 opacity-100"
                    : "invisible -translate-y-1 opacity-0"
                }`}
              >
                <div className="overflow-hidden rounded-lg border border-background-200 bg-background-50 p-2 shadow-soft">
                  <div className="grid grid-cols-1 gap-0.5">
                    {servicesNav.map((s) => (
                      <Link
                        key={s.slug}
                        to={`/services/${s.slug}`}
                        onClick={() => setDesktopServicesOpen(false)}
                        className="flex items-center gap-2 rounded-md px-3 py-2 text-sm text-foreground-700 transition-colors hover:bg-primary-50 hover:text-primary-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500"
                      >
                        <i className="ri-arrow-right-s-line text-primary-500" aria-hidden />
                        {s.label}
                      </Link>
                    ))}
                  </div>
                  <Link
                    to="/services"
                    onClick={() => setDesktopServicesOpen(false)}
                    className="mt-1 flex items-center justify-center gap-1 rounded-md bg-primary-50 px-3 py-2 text-sm font-semibold text-primary-700 transition-colors hover:bg-primary-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500"
                  >
                    View All Services
                    <i className="ri-arrow-right-line" aria-hidden />
                  </Link>
                </div>
              </div>
            </div>

            <NavItem to="/track-order">Shipment Tracking</NavItem>
            <NavItem to="/contact">Contact Us</NavItem>
          </nav>

          <div className="flex shrink-0 items-center gap-2">
            <Link
              to="/contact"
              className="hidden whitespace-nowrap rounded-md bg-primary-600 px-5 py-2.5 text-sm font-semibold text-background-50 transition-colors hover:bg-primary-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:ring-offset-2 lg:inline-flex"
            >
              Get a Quote
            </Link>
            <button
              ref={menuButtonRef}
              type="button"
              onClick={toggleMenu}
              aria-expanded={mobileOpen}
              aria-controls="lsl-mobile-drawer"
              aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
              className="inline-flex h-11 w-11 shrink-0 touch-manipulation items-center justify-center rounded-md border border-background-200 bg-background-50/90 text-foreground-900 shadow-sm transition-colors hover:border-primary-300 hover:bg-primary-50 hover:text-primary-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 lg:hidden"
            >
              <i
                className={mobileOpen ? "ri-close-line text-2xl leading-none" : "ri-menu-line text-2xl leading-none"}
                aria-hidden
              />
            </button>
          </div>
        </div>
      </header>

      {mobileDrawer}
    </>
  );
}

function NavItem({ to, children }: { to: string; children: React.ReactNode }) {
  return (
    <NavLink
      to={to}
      end={to === "/"}
      className={({ isActive }) =>
        `whitespace-nowrap rounded-md px-3 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 ${
          isActive ? "text-primary-700" : "text-foreground-700 hover:text-primary-700"
        }`
      }
    >
      {children}
    </NavLink>
  );
}

function MobileLink({
  to,
  exact = false,
  onNavigate,
  tabIndex,
  children,
}: {
  to: string;
  exact?: boolean;
  onNavigate: () => void;
  tabIndex: number;
  children: React.ReactNode;
}) {
  return (
    <NavLink
      to={to}
      end={exact}
      onClick={onNavigate}
      tabIndex={tabIndex}
      className={({ isActive }) =>
        `flex min-h-[44px] touch-manipulation items-center rounded-md px-3 py-2.5 text-[15px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 ${
          isActive
            ? "bg-primary-50 text-primary-700"
            : "text-foreground-900 hover:bg-background-100 hover:text-primary-700"
        }`
      }
    >
      {children}
    </NavLink>
  );
}