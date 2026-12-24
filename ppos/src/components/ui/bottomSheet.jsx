import { useEffect, useId, useRef } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";

const BottomSheet = ({
  open,
  title,
  onClose,
  children,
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
        onClose();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
      className="fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none overflow-hidden bg-transparent p-0 backdrop:bg-black/40"
    >
      <div className="pointer-events-none flex h-full items-end justify-center">
        <section className="pointer-events-auto flex max-h-[90dvh] w-full max-w-2xl flex-col overflow-hidden rounded-t-2xl bg-white shadow-xl">

          {/* Drag Indicator */}
          <div className="flex shrink-0 justify-center pt-3">
            <div className="h-1 w-10 rounded-full bg-gray-300" />
          </div>

          {/* Header */}
          <div className="flex shrink-0 items-center justify-between border-b border-border px-4 py-3">
            <h2
              id={titleId}
              className="text-lg font-semibold"
            >
              {title}
            </h2>

            <button
              type="button"
              aria-label="ปิด"
              onClick={onClose}
              className="flex size-9 items-center justify-center rounded-lg text-text-secondary hover:bg-background"
            >
              <X size={22} />
            </button>
          </div>

          {/* Content */}
          <div className="min-h-0 flex-1 overflow-y-auto pb-[env(safe-area-inset-bottom)]">
            {children}
          </div>
        </section>
      </div>
    </dialog>,
    document.body,
  );
};

export default BottomSheet;