import {
  Package,
  User,
  LogOut,
  FileText,
  MapPin,
  Award,
  Heart,
} from "lucide-react";

interface SidebarProps {
  user: { name: string; email?: string; avatar?: string };
  activeTab: string;
  onTabChange: (tab: string) => void;
  onLogout: () => void;
}

const NAV_ITEMS = [
  { key: "account", label: "Personal Info", icon: User },
  { key: "tier", label: "Member Tier", icon: Award },
  { key: "orders", label: "My Orders", icon: Package },
  { key: "vouchers", label: "Vouchers", icon: Award },
  { key: "address", label: "Addresses", icon: MapPin },
  { key: "viewed", label: "Recently Viewed", icon: FileText },
  { key: "favorites", label: "Wishlist", icon: Heart },
] as const;

export function Sidebar({
  user,
  activeTab,
  onTabChange,
  onLogout,
}: SidebarProps) {
  return (
    <div className="w-full md:w-1/4 lg:w-1/5 shrink-0">
      <div className="bg-surface rounded-sm h-full flex flex-col">
        {/* User Info Header */}
        <div className="p-4 flex items-center gap-3 border-b border-border/50">
          <div
            data-testid="sidebar-avatar"
            className="w-12 h-12 rounded-full overflow-hidden shrink-0 border-2 border-border"
          >
            {user.avatar ? (
              <img
                src={user.avatar}
                alt=""
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
            ) : (
              <div className="w-full h-full bg-success text-white flex items-center justify-center font-bold text-lg">
                {user.name?.substring(0, 2).toUpperCase() || "ME"}
              </div>
            )}
          </div>
          <div className="overflow-hidden">
            <p className="font-bold text-sm text-ink truncate">{user.name}</p>
            <p className="text-[11px] text-ink-muted truncate">{user.email}</p>
          </div>
        </div>

        {/* Navigation */}
        <nav
          aria-label="Account Settings"
          className="flex flex-row md:flex-col overflow-x-auto no-scrollbar py-2.5 px-2 md:px-0 md:py-4 flex-1 gap-1.5 md:gap-2"
        >
          {NAV_ITEMS.map(({ key, label, icon: Icon }) => (
            <button
              key={key}
              onClick={() => onTabChange(key)}
              className={`flex items-center gap-2 md:gap-3 px-3 md:px-4 py-2 md:py-2.5 text-sm whitespace-nowrap rounded-sm md:rounded-none transition-colors shrink-0 ${
                activeTab === key
                  ? "text-brand font-bold bg-brand/5 md:bg-transparent"
                  : "text-ink hover:text-brand"
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              {label}
            </button>
          ))}
          <button
            onClick={onLogout}
            className="flex items-center gap-2 md:gap-3 px-3 md:px-4 py-2 md:py-2.5 text-sm text-ink hover:text-brand whitespace-nowrap transition-colors shrink-0"
          >
            <LogOut className="w-4 h-4 shrink-0" /> Sign Out
          </button>
        </nav>
      </div>
    </div>
  );
}
