import { FormEvent, useEffect, useState } from "react";
import { ArrowUp, Bot, Check, RefreshCw, ShoppingBag, X } from "lucide-react";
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

export function ShoppingAssistant() {
  const [conversationId, setConversationId] = useState("");
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [entries, setEntries] = useState<ChatEntry[]>([]);
  const [loading, setLoading] = useState(false);
  const [confirmingKey, setConfirmingKey] = useState<string | null>(null);
  const [confirmedKeys, setConfirmedKeys] = useState<Record<string, boolean>>({});
  const [actionError, setActionError] = useState<Record<string, string>>({});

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

  function resetConversation() {
    setEntries([]);
    setConversationId("");
    setConfirmedKeys({});
    setActionError({});
  }

  return (
    <>
      {open && (
        <section className="fixed bottom-20 right-5 z-50 flex h-[min(580px,calc(100vh-6.5rem))] w-[min(380px,calc(100vw-2rem))] flex-col overflow-hidden rounded-sm bg-surface shadow-ui-soft border border-border">
          <header className="flex items-center justify-between bg-brand px-4 py-3 text-white">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="h-7 w-7 shrink-0 overflow-hidden rounded-full">
                <img
                  src="/logo.png"
                  alt="GlowUp"
                  className="h-full w-full scale-150 object-cover"
                />
              </div>
              <p className="text-sm font-semibold truncate">GlowUp AI Assistant</p>
            </div>
            <div className="flex items-center gap-1 shrink-0">
              {entries.length > 0 && (
                <button
                  type="button"
                  title="Cuộc trò chuyện mới"
                  aria-label="Cuộc trò chuyện mới"
                  onClick={resetConversation}
                  className="rounded-sm p-1 text-white/85 transition hover:bg-white/15 hover:text-white"
                >
                  <RefreshCw size={16} />
                </button>
              )}
              <button
                aria-label="Đóng trợ lý"
                onClick={() => setOpen(false)}
                className="rounded-sm p-1 text-white/85 transition hover:bg-white/15 hover:text-white"
              >
                <X size={18} />
              </button>
            </div>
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
                    <div className="max-w-[85%] rounded-sm bg-brand px-3 py-2 text-white selection:bg-white/25 selection:text-white">
                      {entry.text}
                    </div>
                  </div>
                );
              }
              const item = entry.data;
              const feedbackKey = `${item.conversation_id}-${index}`;
              return (
                <div key={feedbackKey} className="space-y-2">
                  <div className="flex items-start gap-2">
                    <div className="mt-0.5 h-6 w-6 shrink-0 overflow-hidden rounded-full border border-border">
                      <img
                        src="/logo.png"
                        alt="GlowUp"
                        className="h-full w-full scale-150 object-cover"
                      />
                    </div>
                    <div className="rounded-sm bg-surface-soft p-3 text-ink">{item.message}</div>
                  </div>
                  {item.mode === "sequence" && (
                    <div className="text-[11px] text-ink-muted">Đang xử lý theo từng bước để bảo vệ giỏ hàng của bạn.</div>
                  )}
                  {item.intent === "greeting" && index === entries.length - 1 && (
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {QUICK_PROMPTS.map((prompt) => (
                        <button
                          key={prompt}
                          type="button"
                          onClick={() => void sendMessage(prompt)}
                          className="rounded-sm border border-border bg-surface px-2.5 py-1.5 text-xs text-ink transition hover:border-brand hover:bg-brand-light hover:text-brand"
                        >
                          {prompt}
                        </button>
                      ))}
                    </div>
                  )}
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
            {loading && (
              <div className="flex items-center gap-2">
                <div className="h-6 w-6 shrink-0 overflow-hidden rounded-full border border-border">
                  <img src="/logo.png" alt="GlowUp" className="h-full w-full scale-150 object-cover" />
                </div>
                <div className="inline-flex items-center gap-1 rounded-sm bg-surface-soft px-3 py-2.5">
                  <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-ink-muted [animation-delay:-0.3s]" />
                  <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-ink-muted [animation-delay:-0.15s]" />
                  <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-ink-muted" />
                </div>
              </div>
            )}
          </div>

          <form onSubmit={submit} className="p-3 pt-2">
            <div className="flex items-center gap-2 rounded-sm border border-border bg-surface-soft px-3 py-1.5 transition focus-within:border-brand focus-within:bg-surface">
              <input
                value={message}
                onChange={(event) => setMessage(event.target.value)}
                placeholder="Nhập tin nhắn…"
                className="min-w-0 flex-1 bg-transparent text-sm text-ink outline-none placeholder:text-ink-muted"
              />
              <button
                aria-label="Gửi tin nhắn"
                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-sm bg-brand text-white transition hover:bg-brand-dark disabled:opacity-50"
                disabled={loading}
              >
                <ArrowUp size={15} />
              </button>
            </div>
          </form>
        </section>
      )}

      <button
        type="button"
        title="GlowUp AI Assistant"
        aria-label="Mở GlowUp AI Assistant"
        onClick={() => setOpen((value) => !value)}
        className="fixed bottom-5 right-5 z-50 flex h-12 w-12 items-center justify-center rounded-full bg-brand text-white shadow-ui-soft transition hover:scale-105 hover:bg-brand-dark"
      >
        <Bot size={22} />
      </button>
    </>
  );
}
