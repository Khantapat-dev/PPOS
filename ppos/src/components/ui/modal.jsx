import { useEffect, useId, useRef } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";

const Modal = ({
  open,
  title,
  onClose,
  children,
  closable = true,
}) => {
  const dialogRef = useRef(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;

    if (!dialog) return;

    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }

    return () => {
      if (dialog.open) {
        dialog.close();
      }
    };
  }, [open]);

  return createPortal(
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault();

        if (closable) {
          onClose();
        }
      }}
      className="fixed inset-0 m-auto max-h-[calc(100dvh-1rem)] w-[calc(100%-1rem)] max-w-lg overflow-visible rounded-xl bg-white p-0 text-text-primary shadow-xl backdrop:bg-black/40 sm:max-h-[90dvh] sm:w-[calc(100%-2rem)] sm:rounded-2xl"
    >
      <div className="flex max-h-[calc(100dvh-1rem)] min-h-0 flex-col overflow-hidden rounded-xl sm:max-h-[90dvh] sm:rounded-2xl">
        {/* Header */}
        <div className="flex shrink-0 items-center justify-between gap-3 border-b border-border px-4 py-3 sm:px-6 sm:py-4">
          <h2
            id={titleId}
            className="min-w-0 break-words text-base font-semibold sm:text-lg"
          >
            {title}
          </h2>

          {closable && (
            <button
              type="button"
              aria-label="ปิด"
              onClick={onClose}
              className="flex size-10 shrink-0 items-center justify-center rounded-lg text-text-secondary transition-colors hover:bg-background hover:text-primary"
            >
              <X size={22} />
            </button>
          )}
        </div>

        {/* Scrollable Content */}
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-4 sm:p-6">
          {children}
        </div>
      </div>
    </dialog>,
    document.body,
  );
};

export default Modal;