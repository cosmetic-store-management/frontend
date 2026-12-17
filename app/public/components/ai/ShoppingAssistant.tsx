import { FormEvent, useEffect, useState } from "react";
import { Bot, Check, Headset, MessageCircle, Phone, Send, ShoppingBag, X } from "lucide-react";
import { toast } from "sonner";
import { useAuthStore } from "@/auth/store/auth.store";
import { addCartItemAPI } from "@/public/services/cart.service";

type ProductCard = {
  product_id: string;
  name: string;
  price: number;
  available: boolean;
};

type PendingAction = {
  action_type: string;
  confirmation_required: boolean;
  action: {
    variant_id: string;
    quantity: number;
    product_name: string;
  };
};

type ChatResponse = {
  conversation_id: string;
  message: string;
  products: ProductCard[];
  pending_actions?: PendingAction[];
  intent?: string;
  mode?: "direct" | "sequence";
  requires_confirmation?: boolean;
  requires_clarification?: boolean;
};

type ChatEntry =
  | { role: "user"; text: string }
  | { role: "assistant"; data: ChatResponse };

const QUICK_PROMPTS = [
  "Tìm serum Vitamin C",
  "Shop có mã giảm giá nào không?",
  "Gợi ý routine cho da dầu",
];

const SUPPORT_CHANNELS = [
  { label: "Zalo OA", detail: "Chat trực tiếp", icon: "zalo" },
  { label: "Facebook Messenger", detail: "Nhắn tin fanpage", icon: "messenger" },
  { label: "Hotline", detail: "Tổng đài hỗ trợ", icon: "phone" },
] as const;

export function ShoppingAssistant() {
  const [conversationId, setConversationId] = useState("");
  const [open, setOpen] = useState(false);
  const [contactOpen, setContactOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [entries, setEntries] = useState<ChatEntry[]>([]);
  const [loading, setLoading] = useState(false);
  const [confirmingKey, setConfirmingKey] = useState<string | null>(null);
  const [confirmedKeys, setConfirmedKeys] = useState<Record<string, boolean>>({});
  const [actionError, setActionError] = useState<Record<string, string>>({});
  const [feedback, setFeedback] = useState<Record<string, number>>({});

  useEffect(() => {
    const key = "cosmetic-shop-ai-conversation";
    const existing = window.localStorage.getItem(key);
    const created = existing || crypto.randomUUID();
    window.localStorage.setItem(key, created);
    setConversationId(created);
  }, []);

  async function sendMessage(rawText: string) {
    const value = rawText.trim();
    if (!value || !conversationId || loading) return;
    setMessage("");
    setEntries((current) => [...current, { role: "user", text: value }]);
    setLoading(true);
    try {
      const token = useAuthStore.getState().token;
      const headers: Record<string, string> = {
        "Content-Type": "application/json",
        Accept: "application/json",
      };
      if (token) headers.Authorization = `Bearer ${token}`;

      const res = await fetch("/api/ai/chat", {
        method: "POST",
        headers,
        body: JSON.stringify({
          conversation_id: conversationId,
          message: value,
        }),
      });
      if (!res.ok) {
        const errText = await res.text().catch(() => "");
        throw new Error(errText || `Lỗi máy chủ (${res.status})`);
      }
      const response = (await res.json()) as ChatResponse;
      setEntries((current) => [...current, { role: "assistant", data: response }]);
    } catch (error) {
      setEntries((current) => [
        ...current,
        {
          role: "assistant",
          data: {
            conversation_id: conversationId,
            message: error instanceof Error ? error.message : "AI chưa sẵn sàng.",
            products: [],
          },
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    void sendMessage(message);
  }

  async function confirmPendingAction(key: string, pending: PendingAction) {
    if (confirmingKey || confirmedKeys[key]) return;
    setConfirmingKey(key);
    setActionError((prev) => {
      const next = { ...prev };
      delete next[key];
      return next;
    });
    try {
      await addCartItemAPI(pending.action.variant_id, pending.action.quantity);
      setConfirmedKeys((prev) => ({ ...prev, [key]: true }));
    } catch (error) {
      setActionError((prev) => ({
        ...prev,
        [key]: error instanceof Error ? error.message : "Không thể thêm vào giỏ hàng.",
      }));
    } finally {
      setConfirmingKey(null);
    }
  }

  async function sendFeedback(key: string, conversationId: string, rating: 1 | -1) {
    if (feedback[key]) return;
    try {
      const res = await fetch("/api/ai/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ conversation_id: conversationId, rating }),
      });
      if (!res.ok) throw new Error("feedback_failed");
      setFeedback((current) => ({ ...current, [key]: rating }));
    } catch {
      // Feedback is best-effort and must never interrupt shopping.
    }
  }

  return (
    <>
      {open && (
        <section className="fixed bottom-34 right-5 z-50 flex h-[min(560px,calc(100vh-10rem))] w-[min(390px,calc(100vw-2rem))] flex-col overflow-hidden rounded-md bg-surface shadow-2xl ring-1 ring-black/5">
          <header className="flex items-center justify-between bg-brand px-4 py-3 text-white">
            <p className="text-sm font-semibold">Beauty Assistant</p>
            <button
              aria-label="Đóng trợ lý"
              onClick={() => setOpen(false)}
              className="rounded-sm p-1 text-white/85 transition hover:bg-white/15 hover:text-white"
            >
              <X size={18} />
            </button>
          </header>

          <div className="flex-1 space-y-2.5 overflow-y-auto p-3 text-sm">
            {entries.length === 0 && (
              <div className="space-y-2.5">
                <div className="rounded-sm bg-brand-light p-3 text-ink-muted">
                  Bạn đang tìm sản phẩm gì? Chọn gợi ý nhanh hoặc nhập nhu cầu của bạn bên dưới.
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {QUICK_PROMPTS.map((prompt) => (
                    <button
                      key={prompt}
                      type="button"
                      onClick={() => void sendMessage(prompt)}
                      className="rounded-sm bg-surface-soft px-2.5 py-1.5 text-xs text-ink transition hover:bg-brand-light hover:text-brand"
                    >
                      {prompt}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {entries.map((entry, index) => {
              if (entry.role === "user") {
                return (
                  <div key={`user-${index}`} className="flex justify-end">
                    <div className="max-w-[85%] rounded-sm bg-brand px-3 py-2 text-white">
                      {entry.text}
                    </div>
                  </div>
                );
              }
              const item = entry.data;
              const feedbackKey = `${item.conversation_id}-${index}`;
              return (
                <div key={feedbackKey} className="space-y-2">
                  <div className="rounded-sm bg-surface-soft p-3 text-ink">{item.message}</div>
                  {item.mode === "sequence" && (
                    <div className="text-[11px] text-ink-muted">Đang xử lý theo từng bước để bảo vệ giỏ hàng của bạn.</div>
                  )}
                  <div className="flex items-center gap-2 text-[11px] text-ink-muted">
                    <span>Phản hồi câu trả lời:</span>
                    <button
                      type="button"
                      disabled={Boolean(feedback[feedbackKey])}
                      onClick={() => void sendFeedback(feedbackKey, item.conversation_id, 1)}
                      className="rounded px-1.5 py-0.5 hover:bg-brand-light disabled:opacity-60"
                    >
                      Hữu ích
                    </button>
                    <button
                      type="button"
                      disabled={Boolean(feedback[feedbackKey])}
                      onClick={() => void sendFeedback(feedbackKey, item.conversation_id, -1)}
                      className="rounded px-1.5 py-0.5 hover:bg-brand-light disabled:opacity-60"
                    >
                      Chưa hữu ích
                    </button>
                  </div>
                  {item.products.map((product) => (
                    <div key={product.product_id} className="rounded-sm bg-surface-soft/70 p-3">
                      <p className="font-medium text-ink">{product.name}</p>
                      <p className="text-xs text-ink-muted">
                        <span className="font-semibold text-brand">{product.price.toLocaleString("vi-VN")} ₫</span> ·{" "}
                        {product.available ? "Còn hàng" : "Tạm hết"}
                      </p>
                    </div>
                  ))}
                  {(item.pending_actions ?? []).map((pending, actionIndex) => {
                    const key = `${item.conversation_id}-${index}-${actionIndex}`;
                    const confirmed = Boolean(confirmedKeys[key]);
                    const isConfirming = confirmingKey === key;
                    return (
                      <div key={key} className="space-y-2 rounded-sm bg-brand-light p-3">
                        <div className="flex items-center gap-2 text-xs font-medium text-ink">
                          <ShoppingBag size={14} className="text-brand" />
                          <span>
                            {pending.action.product_name} × {pending.action.quantity}
                          </span>
                        </div>
                        {actionError[key] && <p className="text-xs text-danger">{actionError[key]}</p>}
                        <button
                          type="button"
                          disabled={confirmed || isConfirming}
                          onClick={() => confirmPendingAction(key, pending)}
                          className="inline-flex items-center gap-1.5 rounded-sm bg-brand px-3 py-1.5 text-xs font-medium text-white transition hover:bg-brand-dark disabled:opacity-60"
                        >
                          {confirmed && <Check size={13} />}
                          {confirmed
                            ? "Đã thêm vào giỏ"
                            : isConfirming
                              ? "Đang thêm…"
                              : "Xác nhận thêm vào giỏ"}
                        </button>
                      </div>
                    );
                  })}
                </div>
              );
            })}
            {loading && <div className="text-xs text-ink-muted">Đang tìm sản phẩm…</div>}
          </div>

          <form onSubmit={submit} className="flex gap-2 p-3 pt-2">
            <input
              value={message}
              onChange={(event) => setMessage(event.target.value)}
              placeholder="Hỏi về sản phẩm…"
              className="min-w-0 flex-1 rounded-sm bg-surface-soft px-3 py-2 text-sm text-ink outline-none ring-1 ring-transparent transition focus:bg-surface focus:ring-brand"
            />
            <button
              aria-label="Gửi tin nhắn"
              className="rounded-sm bg-brand px-3 text-white transition hover:bg-brand-dark disabled:opacity-50"
              disabled={loading}
            >
              <Send size={16} />
            </button>
          </form>
        </section>
      )}

      {contactOpen && (
        <div className="fixed bottom-20 right-20 z-50 w-60 overflow-hidden rounded-md bg-surface p-2 shadow-2xl ring-1 ring-black/10">
          <div className="flex items-center justify-between px-2 py-1.5">
            <p className="text-xs font-semibold text-ink">Liên hệ cửa hàng</p>
            <button
              type="button"
              aria-label="Đóng kênh liên hệ"
              onClick={() => setContactOpen(false)}
              className="rounded-sm p-0.5 text-ink-muted transition hover:text-ink"
            >
              <X size={14} />
            </button>
          </div>
          <div className="space-y-1">
            {SUPPORT_CHANNELS.map((channel) => (
              <button
                key={channel.label}
                type="button"
                onClick={() => {
                  setContactOpen(false);
                  toast.info(`${channel.label} sắp ra mắt. Bạn có thể hỏi Beauty Assistant trước nhé!`);
                }}
                className="flex w-full items-center gap-2.5 rounded-sm px-2.5 py-2 text-left text-xs transition hover:bg-brand-light"
              >
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-surface-soft text-brand">
                  {channel.icon === "phone" ? <Phone size={14} /> : <MessageCircle size={14} />}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-medium text-ink">{channel.label}</span>
                  <span className="block text-[11px] text-ink-muted">{channel.detail}</span>
                </span>
                <span className="shrink-0 rounded-sm bg-surface-soft px-1.5 py-0.5 text-[10px] font-medium text-ink-muted">
                  Sắp ra mắt
                </span>
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="fixed bottom-5 right-5 z-50 flex flex-col items-end gap-2.5">
        <button
          type="button"
          title="Liên hệ cửa hàng"
          aria-label="Liên hệ cửa hàng"
          onClick={() => {
            setContactOpen((value) => !value);
            setOpen(false);
          }}
          className="flex h-12 w-12 items-center justify-center rounded-full bg-surface text-ink shadow-lg ring-1 ring-black/10 transition hover:scale-105 hover:text-brand"
        >
          <Headset size={20} />
        </button>

        <button
          type="button"
          title="Beauty Assistant"
          aria-label="Mở Beauty Assistant"
          onClick={() => {
            setOpen((value) => !value);
            setContactOpen(false);
          }}
          className="flex h-12 w-12 items-center justify-center rounded-full bg-brand text-white shadow-xl transition hover:scale-105 hover:bg-brand-dark"
        >
          <Bot size={22} />
        </button>
      </div>
    </>
  );
}
