"use client";
import * as Dialog from "@radix-ui/react-dialog";
import { ReactNode } from "react";
import { Button } from "@ui/Button";

type Props = {
  open: boolean;
  title?: ReactNode;
  children: ReactNode;
  onClose: () => void;
  footer?: ReactNode;
  loading?: boolean;
};

export function Modal({
  open,
  title,
  children,
  onClose,
  footer,
  loading,
}: Props) {
  return (
    <Dialog.Root open={open} onOpenChange={(v) => !v && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/40" />
        <Dialog.Content className="fixed left-1/2 top-1/2 z-[60] w-[90vw] max-w-xl -translate-x-1/2 -translate-y-1/2 rounded-lg bg-background text-foreground shadow-xl border border-foreground/10 focus:outline-none">
          <div className="flex items-center justify-between p-4 border-b border-foreground/10">
            <Dialog.Title className="font-semibold">{title}</Dialog.Title>
            <Dialog.Close asChild>
              <Button variant="ghost" aria-label="Close">
                ✕
              </Button>
            </Dialog.Close>
          </div>
          <div className="p-4 min-h-24">
            {loading ? (
              <div className="flex items-center gap-2 text-sm text-foreground/70">
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-foreground/30 border-t-foreground" />
                Loading...
              </div>
            ) : (
              children
            )}
          </div>
          <div className="p-3 border-t border-foreground/10 flex justify-end gap-2">
            {footer}
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
