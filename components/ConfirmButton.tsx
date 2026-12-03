'use client';

// Űrlapgomb, ami küldés előtt megerősítést kér (pl. azonnali lemondásnál).
// A formAction-nel egy másik szerverakciót indít, mint az űrlap (pl. törlés egy szerkesztő űrlapon belül).
export function ConfirmButton({ message, className, children, formAction }: { message: string; className?: string; children: React.ReactNode; formAction?: (formData: FormData) => void | Promise<void> }) {
  return (
    <button
      type="submit"
      className={className}
      formAction={formAction}
      formNoValidate={formAction ? true : undefined}
      onClick={(e) => {
        if (!window.confirm(message)) e.preventDefault();
      }}
    >
      {children}
    </button>
  );
}
