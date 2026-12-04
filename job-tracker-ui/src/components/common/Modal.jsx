import { useEffect, useRef } from "react";
import "./Modal.css";

function Modal({ open, onClose, label, children }) {
  const dialogRef = useRef(null);

  // Open/close the native <dialog> when the "open" prop changes
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={dialogRef}
      className="modal"
      aria-label={label}
      onCancel={(e) => {
        e.preventDefault(); // Escape: let React state close it
        onClose();
      }}
      onClick={(e) => {
        if (e.target === dialogRef.current) onClose(); // click on the backdrop
      }}
    >
      <div className="modal-body">
        <button type="button" className="modal-close" onClick={onClose} aria-label="Close">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </button>
        {open && children}
      </div>
    </dialog>
  );
}

export default Modal;