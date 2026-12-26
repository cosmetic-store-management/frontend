import { Link } from "react-router";
import {
  Instagram,
  MapPin,
  Phone,
  Mail,
  Youtube,
  Music2,
} from "lucide-react";
import { toast } from "sonner";
import { useSetting } from "@/public/hooks/useSetting";

function ZaloIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <path d="M24 4C12.95 4 4 12.16 4 22.22c0 5.66 2.83 10.72 7.28 14.07L9.5 43.2a.8.8 0 0 0 1.13.92l7.52-3.48c1.85.5 3.81.78 5.85.78 11.05 0 20-8.16 20-18.22S35.05 4 24 4Zm-7.6 24.4h-6.1a1.1 1.1 0 0 1-.88-1.76l5.45-7.34h-4.77a1.1 1.1 0 1 1 0-2.2h6.8a1.1 1.1 0 0 1 .88 1.76l-5.45 7.34h4.07a1.1 1.1 0 1 1 0 2.2Zm6.9 0h-1.9v-.78a3.1 3.1 0 0 1-2.25.98 3.65 3.65 0 0 1 0-7.3 3.1 3.1 0 0 1 2.25.98v-.78h1.9v6.9Zm3.7 0h-1.9V17.1h1.9v11.3Zm5.15.2a3.65 3.65 0 1 1 0-7.3 3.65 3.65 0 0 1 0 7.3Zm-12.6-5.4a1.75 1.75 0 1 0 0 3.5 1.75 1.75 0 0 0 0-3.5Zm12.6 0a1.75 1.75 0 1 0 0 3.5 1.75 1.75 0 0 0 0-3.5Z" />
    </svg>
  );
}

function MessengerIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <path d="M12 2C6.477 2 2 6.145 2 11.259c0 2.913 1.454 5.512 3.726 7.21V22l3.405-1.869c.909.252 1.871.388 2.869.388 5.523 0 10-4.145 10-9.26C22 6.145 17.523 2 12 2Zm1.003 12.466-2.548-2.718-4.97 2.718 5.467-5.802 2.61 2.718 4.908-2.718-5.467 5.802Z" />
    </svg>
  );
}

export default function Footer() {
  const { settings } = useSetting();

  return (
    <footer className="mt-auto" style={{ background: "hsl(345, 20%, 8%)" }}>
      {/* ── Main Footer ── */}
      <div className="max-w-300 w-full mx-auto px-4 py-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8">
          {/* Brand Column */}
          <div className="lg:col-span-4 space-y-6">
            <Link to="/" className="inline-flex items-center gap-2.5 group">
              <div className="w-9 h-9 rounded-xl overflow-hidden shrink-0 transition-transform duration-300 group-hover:scale-105">
                <img
                  src="/logo.png"
                  alt="GlowUp"
                  className="w-full h-full object-cover scale-[1.4]"
                />
              </div>
              <span
                className="text-2xl font-bold tracking-tight text-white notranslate"
                style={{
                  fontFamily:
                    "var(--font-display, 'Playfair Display', Georgia, serif)",
                }}
              >
                Glow<span style={{ color: "hsl(352, 72%, 62%)" }}>Up</span>
              </span>
            </Link>

            <p
              className="text-sm leading-relaxed"
              style={{ color: "hsl(345, 8%, 55%)" }}
            >
              {settings.seoDescription ??
                "Pioneering authentic beauty for modern Asian women. Curated skincare and cosmetics that celebrate your natural glow."}
            </p>

            <div className="space-y-3">
              {settings.storeAddress && (
                <div className="flex items-start gap-3">
                  <MapPin
                    className="w-4 h-4 shrink-0 mt-0.5"
                    style={{ color: "hsl(352, 72%, 62%)" }}
                  />
                  <span
                    className="text-sm"
                    style={{ color: "hsl(345, 8%, 55%)" }}
                  >
                    {settings.storeAddress}
                  </span>
                </div>
              )}
              {settings.phone && (
                <div className="flex items-center gap-3">
                  <Phone
                    className="w-4 h-4 shrink-0"
                    style={{ color: "hsl(352, 72%, 62%)" }}
                  />
                  <span className="text-sm font-semibold text-white">
                    {settings.phone}{" "}
                    <span
                      className="font-normal"
                      style={{ color: "hsl(345, 8%, 55%)" }}
                    >
                      (8:00–22:00)
                    </span>
                  </span>
                </div>
              )}
              {settings.email && (
                <div className="flex items-center gap-3">
                  <Mail
                    className="w-4 h-4 shrink-0"
                    style={{ color: "hsl(352, 72%, 62%)" }}
                  />
                  <span
                    className="text-sm"
                    style={{ color: "hsl(345, 8%, 55%)" }}
                  >
                    {settings.email}
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* About Links */}
          <div className="lg:col-span-2">
            <h3
              className="text-[11px] font-bold uppercase tracking-widest mb-5"
              style={{ color: "hsl(345, 10%, 94%)" }}
            >
              ABOUT
            </h3>
            <ul className="space-y-3 text-sm">
              {[
                { to: "/about", label: "Our Story" },
                { to: "#", label: "Store Locator" },
                { to: "#", label: "Careers" },
                { to: "/blog", label: "Beauty Blog" },
                { to: "#", label: "Privacy Policy" },
                { to: "#", label: "Terms of Use" },
              ].map(({ to, label }) => (
                <li key={label}>
                  <Link
                    to={to}
                    className="transition-all duration-200 hover:translate-x-1 inline-block"
                    style={{ color: "hsl(345, 8%, 55%)" }}
                    onMouseEnter={(e) =>
                      (e.currentTarget.style.color = "hsl(352, 72%, 62%)")
                    }
                    onMouseLeave={(e) =>
                      (e.currentTarget.style.color = "hsl(345, 8%, 55%)")
                    }
                  >
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Support Links */}
          <div className="lg:col-span-2">
            <h3
              className="text-[11px] font-bold uppercase tracking-widest mb-5"
              style={{ color: "hsl(345, 10%, 94%)" }}
            >
              SUPPORT
            </h3>
            <ul className="space-y-3 text-sm">
              {[
                { to: "#", label: "Help Center (FAQ)" },
                { to: "#", label: "How to Order" },
                { to: "#", label: "Payment Methods" },
                { to: "#", label: "Shipping Policy" },
                { to: "#", label: "Return Policy" },
                { to: "#", label: "Track My Order" },
              ].map(({ to, label }) => (
                <li key={label}>
                  <Link
                    to={to}
                    className="transition-all duration-200 hover:translate-x-1 inline-block"
                    style={{ color: "hsl(345, 8%, 55%)" }}
                    onMouseEnter={(e) =>
                      (e.currentTarget.style.color = "hsl(352, 72%, 62%)")
                    }
                    onMouseLeave={(e) =>
                      (e.currentTarget.style.color = "hsl(345, 8%, 55%)")
                    }
                  >
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Newsletter + Social */}
          <div className="lg:col-span-4">
            <h3
              className="text-[11px] font-bold uppercase tracking-widest mb-5"
              style={{ color: "hsl(345, 10%, 94%)" }}
            >
              STAY IN THE GLOW
            </h3>
            <p className="text-sm mb-5 text-white/70">
              Beauty tips, exclusive offers, and new arrivals — straight to your
              inbox.
            </p>

            <form
              className="flex mb-8 rounded-sm overflow-hidden border"
              style={{ borderColor: "hsl(345, 12%, 18%)" }}
            >
              <input
                type="email"
                placeholder="Your email address"
                className="flex-1 px-4 py-3 text-sm text-white focus:outline-none placeholder:opacity-40"
                style={{ background: "hsl(345, 12%, 13%)", border: "none" }}
              />
              <button
                type="button"
                className="px-5 py-3 text-sm font-semibold text-white transition-opacity hover:opacity-90 shrink-0"
                style={{ background: "hsl(352, 72%, 52%)" }}
              >
                Subscribe
              </button>
            </form>

            <h3
              className="text-[11px] font-bold uppercase tracking-widest mb-4"
              style={{ color: "hsl(345, 10%, 94%)" }}
            >
              FOLLOW US
            </h3>
            <div className="flex items-center flex-wrap gap-2.5">
              {/* Zalo OA */}
              {settings.zaloUrl ? (
                <a
                  href={settings.zaloUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  title="Zalo OA"
                  aria-label="Zalo OA"
                  className="group relative w-9 h-9 rounded-sm flex items-center justify-center text-white transition-all duration-200 hover:scale-110"
                  style={{ background: "hsl(345, 12%, 16%)" }}
                  onMouseEnter={(e) =>
                    (e.currentTarget.style.background = "#0068FF")
                  }
                  onMouseLeave={(e) =>
                    (e.currentTarget.style.background = "hsl(345, 12%, 16%)")
                  }
                >
                  <ZaloIcon className="w-4 h-4" />
                  <span className="pointer-events-none absolute -top-8 left-1/2 -translate-x-1/2 whitespace-nowrap rounded bg-black/90 px-2 py-1 text-[11px] text-white opacity-0 transition-opacity group-hover:opacity-100">
                    Zalo OA
                  </span>
                </a>
              ) : (
                <button
                  type="button"
                  title="Zalo OA"
                  aria-label="Zalo OA"
                  onClick={() => toast.info("Zalo OA is coming soon!")}
                  className="group relative w-9 h-9 rounded-sm flex items-center justify-center text-white transition-all duration-200 hover:scale-110 cursor-pointer"
                  style={{ background: "hsl(345, 12%, 16%)" }}
                  onMouseEnter={(e) =>
                    (e.currentTarget.style.background = "#0068FF")
                  }
                  onMouseLeave={(e) =>
                    (e.currentTarget.style.background = "hsl(345, 12%, 16%)")
                  }
                >
                  <ZaloIcon className="w-4 h-4" />
                  <span className="pointer-events-none absolute -top-8 left-1/2 -translate-x-1/2 whitespace-nowrap rounded bg-black/90 px-2 py-1 text-[11px] text-white opacity-0 transition-opacity group-hover:opacity-100">
                    Zalo OA
                  </span>
                </button>
              )}

              {/* Facebook Messenger */}
              {settings.facebookUrl ? (
                <a
                  href={settings.facebookUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  title="Facebook Messenger"
                  aria-label="Facebook Messenger"
                  className="group relative w-9 h-9 rounded-sm flex items-center justify-center text-white transition-all duration-200 hover:scale-110"
                  style={{ background: "hsl(345, 12%, 16%)" }}
                  onMouseEnter={(e) =>
                    (e.currentTarget.style.background = "#0084FF")
                  }
                  onMouseLeave={(e) =>
                    (e.currentTarget.style.background = "hsl(345, 12%, 16%)")
                  }
                >
                  <MessengerIcon className="w-4 h-4" />
                  <span className="pointer-events-none absolute -top-8 left-1/2 -translate-x-1/2 whitespace-nowrap rounded bg-black/90 px-2 py-1 text-[11px] text-white opacity-0 transition-opacity group-hover:opacity-100">
                    Facebook Messenger
                  </span>
                </a>
              ) : (
                <button
                  type="button"
                  title="Facebook Messenger"
                  aria-label="Facebook Messenger"
                  onClick={() =>
                    toast.info("Facebook Messenger is coming soon!")
                  }
                  className="group relative w-9 h-9 rounded-sm flex items-center justify-center text-white transition-all duration-200 hover:scale-110 cursor-pointer"
                  style={{ background: "hsl(345, 12%, 16%)" }}
                  onMouseEnter={(e) =>
                    (e.currentTarget.style.background = "#0084FF")
                  }
                  onMouseLeave={(e) =>
                    (e.currentTarget.style.background = "hsl(345, 12%, 16%)")
                  }
                >
                  <MessengerIcon className="w-4 h-4" />
                  <span className="pointer-events-none absolute -top-8 left-1/2 -translate-x-1/2 whitespace-nowrap rounded bg-black/90 px-2 py-1 text-[11px] text-white opacity-0 transition-opacity group-hover:opacity-100">
                    Facebook Messenger
                  </span>
                </button>
              )}

              {/* Hotline */}
              {settings.phone ? (
                <a
                  href={`tel:${settings.phone.replace(/\s+/g, "")}`}
                  title={`Hotline: ${settings.phone}`}
                  aria-label="Hotline"
                  className="group relative w-9 h-9 rounded-sm flex items-center justify-center text-white transition-all duration-200 hover:scale-110"
                  style={{ background: "hsl(345, 12%, 16%)" }}
                  onMouseEnter={(e) =>
                    (e.currentTarget.style.background = "hsl(352, 72%, 52%)")
                  }
                  onMouseLeave={(e) =>
                    (e.currentTarget.style.background = "hsl(345, 12%, 16%)")
                  }
                >
                  <Phone className="w-4 h-4" />
                  <span className="pointer-events-none absolute -top-8 left-1/2 -translate-x-1/2 whitespace-nowrap rounded bg-black/90 px-2 py-1 text-[11px] text-white opacity-0 transition-opacity group-hover:opacity-100">
                    Hotline: {settings.phone}
                  </span>
                </a>
              ) : (
                <button
                  type="button"
                  title="Hotline"
                  aria-label="Hotline"
                  onClick={() => toast.info("Hotline support is coming soon!")}
                  className="group relative w-9 h-9 rounded-sm flex items-center justify-center text-white transition-all duration-200 hover:scale-110 cursor-pointer"
                  style={{ background: "hsl(345, 12%, 16%)" }}
                  onMouseEnter={(e) =>
                    (e.currentTarget.style.background = "hsl(352, 72%, 52%)")
                  }
                  onMouseLeave={(e) =>
                    (e.currentTarget.style.background = "hsl(345, 12%, 16%)")
                  }
                >
                  <Phone className="w-4 h-4" />
                  <span className="pointer-events-none absolute -top-8 left-1/2 -translate-x-1/2 whitespace-nowrap rounded bg-black/90 px-2 py-1 text-[11px] text-white opacity-0 transition-opacity group-hover:opacity-100">
                    Hotline
                  </span>
                </button>
              )}

              {settings.instagramUrl && (
                <a
                  href={settings.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  title="Instagram"
                  aria-label="Instagram"
                  className="group relative w-9 h-9 rounded-sm flex items-center justify-center text-white transition-all duration-200 hover:scale-110"
                  style={{ background: "hsl(345, 12%, 16%)" }}
                  onMouseEnter={(e) =>
                    (e.currentTarget.style.background = "#E4405F")
                  }
                  onMouseLeave={(e) =>
                    (e.currentTarget.style.background = "hsl(345, 12%, 16%)")
                  }
                >
                  <Instagram className="w-4 h-4" />
                  <span className="pointer-events-none absolute -top-8 left-1/2 -translate-x-1/2 whitespace-nowrap rounded bg-black/90 px-2 py-1 text-[11px] text-white opacity-0 transition-opacity group-hover:opacity-100">
                    Instagram
                  </span>
                </a>
              )}
              {settings.tiktokUrl && (
                <a
                  href={settings.tiktokUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  title="TikTok"
                  aria-label="TikTok"
                  className="group relative w-9 h-9 rounded-sm flex items-center justify-center text-white transition-all duration-200 hover:scale-110"
                  style={{ background: "hsl(345, 12%, 16%)" }}
                  onMouseEnter={(e) =>
                    (e.currentTarget.style.background = "hsl(345, 80%, 30%)")
                  }
                  onMouseLeave={(e) =>
                    (e.currentTarget.style.background = "hsl(345, 12%, 16%)")
                  }
                >
                  <Music2 className="w-4 h-4" />
                  <span className="pointer-events-none absolute -top-8 left-1/2 -translate-x-1/2 whitespace-nowrap rounded bg-black/90 px-2 py-1 text-[11px] text-white opacity-0 transition-opacity group-hover:opacity-100">
                    TikTok
                  </span>
                </a>
              )}
              {settings.youtubeUrl && (
                <a
                  href={settings.youtubeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  title="YouTube"
                  aria-label="YouTube"
                  className="group relative w-9 h-9 rounded-sm flex items-center justify-center text-white transition-all duration-200 hover:scale-110"
                  style={{ background: "hsl(345, 12%, 16%)" }}
                  onMouseEnter={(e) =>
                    (e.currentTarget.style.background = "#FF0000")
                  }
                  onMouseLeave={(e) =>
                    (e.currentTarget.style.background = "hsl(345, 12%, 16%)")
                  }
                >
                  <Youtube className="w-4 h-4" />
                  <span className="pointer-events-none absolute -top-8 left-1/2 -translate-x-1/2 whitespace-nowrap rounded bg-black/90 px-2 py-1 text-[11px] text-white opacity-0 transition-opacity group-hover:opacity-100">
                    YouTube
                  </span>
                </a>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* ── Bottom Bar ── */}
      <div className="border-t" style={{ borderColor: "hsl(345, 12%, 13%)" }}>
        <div className="max-w-300 w-full mx-auto px-4 py-5 flex items-center justify-center">
          <p
            className="text-xs text-center"
            style={{ color: "hsl(345, 6%, 40%)" }}
          >
            © {new Date().getFullYear()}{" "}
            <span className="text-white font-medium notranslate">
              {(settings.storeName || "GlowUp").replace(" Cosmetics", "")}
            </span>
            . All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
