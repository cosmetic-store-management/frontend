import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { Brand } from "@/admin/services/brand.service";

interface BrandDetailDialogProps {
  brand: Brand | null;
  onClose: () => void;
}

export function BrandDetailDialog({ brand, onClose }: BrandDetailDialogProps) {
  return (
    <Dialog open={!!brand} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-4xl w-[95vw] max-h-[90vh] flex flex-col p-0 gap-0 overflow-hidden sm:rounded-sm bg-surface shadow-ui-card border-border">
        <DialogHeader className="px-6 py-4 border-b border-border bg-surface shrink-0">
          <DialogTitle className="text-xl font-bold text-ink pr-6">
            Brand Details
          </DialogTitle>
        </DialogHeader>

        {brand && (
          <>
            <div className="flex flex-col md:flex-row flex-1 overflow-hidden">
              <div className="md:w-[35%] border-r border-border bg-surface-soft/20 p-6 shrink-0 flex flex-col items-center justify-center text-center gap-4">
                <div className="w-28 h-28 rounded-sm border border-border overflow-hidden bg-surface flex items-center justify-center shadow-sm">
                  <img
                    src={brand.imageUrl || "https://placehold.co/80x80?text=Logo"}
                    alt={brand.name}
                    className="max-w-full max-h-full object-contain p-2"
                  />
                </div>
                <div className="space-y-1">
                  <h3 className="text-lg font-bold text-ink">{brand.name}</h3>
                  <p className="font-mono text-xs text-ink-muted/80">{brand.slug}</p>
                </div>
                <div className="flex flex-wrap gap-1.5 justify-center">
                  <span
                    className={`inline-flex items-center px-2 py-0.5 text-[11px] font-semibold rounded-sm ${
                      brand.isActive !== false
                        ? "bg-success/10 text-success"
                        : "bg-ink-muted/10 text-ink-muted"
                    }`}
                  >
                    {brand.isActive !== false ? "Visible" : "Hidden"}
                  </span>
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-semibold rounded-sm bg-brand/5 text-brand">
                    {brand.productCount ?? 0} Products
                  </span>
                </div>
              </div>

              <div className="flex-1 p-6 overflow-y-auto space-y-6 text-left">
                <div className="space-y-3">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-ink-muted">
                    General Info
                  </h4>
                  <div className="bg-surface-soft/30 border border-border rounded-sm p-4 grid grid-cols-2 gap-4">
                    <div>
                      <span className="text-[10px] font-semibold uppercase tracking-wider text-ink-muted block">
                        Country of Origin
                      </span>
                      <span className="text-sm font-medium text-ink mt-0.5 block">
                        {brand.country || "—"}
                      </span>
                    </div>
                    <div>
                      <span className="text-[10px] font-semibold uppercase tracking-wider text-ink-muted block">
                        Website
                      </span>
                      <span className="text-sm font-medium text-brand mt-0.5 block truncate">
                        {brand.website ? (
                          <a
                            href={brand.website}
                            target="_blank"
                            rel="noreferrer"
                            className="hover:underline"
                          >
                            {brand.website.replace(/^https?:\/\/(www\.)?/, "")}
                          </a>
                        ) : (
                          "—"
                        )}
                      </span>
                    </div>
                  </div>
                </div>

                {brand.supplierId && (
                  <div className="space-y-3">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-ink-muted">
                      Supplier & Contacts
                    </h4>
                    <div className="bg-surface-soft/30 border border-border rounded-sm p-4 space-y-4">
                      <div>
                        <span className="text-[10px] font-semibold uppercase tracking-wider text-ink-muted block">
                          Supplier Name
                        </span>
                        <span className="text-sm font-semibold text-ink mt-0.5 block">
                          {brand.supplier?.name || brand.supplierName || "—"}
                        </span>
                      </div>
                      <div className="grid grid-cols-2 gap-4 border-t border-border/50 pt-3">
                        <div>
                          <span className="text-[10px] font-semibold uppercase tracking-wider text-ink-muted block">
                            Phone
                          </span>
                          <span className="text-sm font-medium text-ink font-mono mt-0.5 block">
                            {brand.supplier?.phone || "—"}
                          </span>
                        </div>
                        <div>
                          <span className="text-[10px] font-semibold uppercase tracking-wider text-ink-muted block">
                            Email
                          </span>
                          <span
                            className="text-sm font-medium text-ink mt-0.5 block truncate"
                            title={brand.supplier?.email}
                          >
                            {brand.supplier?.email || "—"}
                          </span>
                        </div>
                      </div>
                      {brand.supplier?.contactPerson && (
                        <div className="grid grid-cols-2 gap-4 border-t border-border/50 pt-3">
                          <div>
                            <span className="text-[10px] font-semibold uppercase tracking-wider text-ink-muted block">
                              Contact Person
                            </span>
                            <span className="text-sm font-medium text-ink mt-0.5 block">
                              {brand.supplier.contactPerson}
                              {brand.supplier.contactPosition && (
                                <span className="text-xs text-ink-muted font-normal block">
                                  {brand.supplier.contactPosition}
                                </span>
                              )}
                            </span>
                          </div>
                          <div>
                            <span className="text-[10px] font-semibold uppercase tracking-wider text-ink-muted block">
                              Direct Line
                            </span>
                            <div className="text-sm font-medium text-ink mt-0.5 block">
                              <span className="font-mono block">
                                {brand.contactPhone || brand.supplier.contactPhone || "—"}
                              </span>
                              {(brand.contactEmail || brand.supplier.contactEmail) && (
                                <span className="text-xs text-ink-muted block truncate break-all">
                                  {brand.contactEmail || brand.supplier.contactEmail}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                <div className="space-y-3">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-ink-muted">
                    Description
                  </h4>
                  <div className="bg-surface-soft/30 border border-border rounded-sm p-4 text-sm leading-relaxed text-ink-muted whitespace-pre-wrap">
                    {brand.description || "No description provided."}
                  </div>
                </div>
              </div>
            </div>

            <DialogFooter className="px-6 py-4 border-t border-border bg-surface shrink-0 sm:justify-end">
              <Button
                type="button"
                onClick={onClose}
                className="rounded-sm shadow-none px-6 h-10 font-medium"
                variant="outline"
              >
                Close
              </Button>
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
