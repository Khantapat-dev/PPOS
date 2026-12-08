import { useEffect, useRef } from "react";
import { X } from "lucide-react";

const Modal = ({
  open,
  title,
  onClose,
  children,
  closable = true,
}) => {
  const dialogRef = useRef(null);

  useEffect(() => {
    const dialog = dialogRef.current;

    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  return (
    <dialog
      ref={dialogRef}
      onCancel={(event) => {
        event.preventDefault();

        if (closable) {
          onClose();
        }
      }}
      aria-labelledby="modal-title"
      className="fixed inset-0 m-auto max-h-[90dvh] w-[calc(100%-2rem)] max-w-lg overflow-y-auto rounded-2xl bg-white p-0 text-text-primary shadow-xl backdrop:bg-black/40"
    >
      <div className="flex items-center justify-between border-b border-border px-6 py-4">
        <h2
          id="modal-title"
          className="text-lg font-semibold"
        >
          {title}
        </h2>

        {closable && (
          <button
            type="button"
            aria-label="ปิด"
            onClick={onClose}
            className="text-text-secondary hover:text-primary"
          >
            <X size={22} />
          </button>
        )}
      </div>

      <div className="p-6">
        {children}
      </div>
    </dialog>
  );
};

export default Modal;