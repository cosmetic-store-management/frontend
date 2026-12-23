import { Navigate, Outlet, useLocation } from "react-router";
import { useEffect, useState } from "react";
import { Menu } from "lucide-react";
import AdminSidebar from "./Sidebar";
import { useAuthStore } from "@/auth/store/auth.store";

export default function AdminLayout() {
  const { isAuthenticated: isLoggedIn, user } = useAuthStore();
  const isAdmin = ["owner", "manager", "staff"].includes(user?.role || "");
  const [isMounted, setIsMounted] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => {
    setIsMounted(true);
  }, []);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  // Đợi client mount để đọc localStorage (tránh lỗi SSR Navigate)
  if (!isMounted) {
    return null;
  }

  // Chặn khách, chỉ cho admin vào
  if (!isLoggedIn || !isAdmin) {

    return <Navigate to={`/login?returnUrl=/admin`} replace />;
  }

  return (
    <div className="admin-theme relative flex flex-col lg:flex-row h-screen w-full overflow-hidden bg-background text-foreground">
      {/* Mobile Top Header */}
      <header className="lg:hidden flex items-center justify-between px-4 py-3 border-b border-border bg-card shrink-0 z-30">
        <div className="flex items-center gap-3">
          <button
            type="button"
            aria-label="Open navigation menu"
            onClick={() => setMobileMenuOpen(true)}
            className="p-1.5 -ml-1.5 rounded-sm text-ink hover:bg-surface-soft transition-colors"
          >
            <Menu className="w-5 h-5" />
          </button>
          <div className="flex items-center gap-2">
            <img
              src="/logo.png"
              alt="GlowUp Logo"
              className="w-7 h-7 object-contain rounded-full mix-blend-multiply"
            />
            <span
              className="font-bold text-lg tracking-wide text-ink leading-none notranslate"
              style={{
                fontFamily:
                  "var(--font-display, 'Playfair Display', Georgia, serif)",
              }}
            >
              GlowUp.
            </span>
          </div>
        </div>
      </header>

      <AdminSidebar
        mobileOpen={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
      />
      <main className="flex-1 min-w-0 h-full overflow-y-auto p-4 md:p-6 lg:p-8 flex flex-col">
        <Outlet />
      </main>
    </div>
  );
}
