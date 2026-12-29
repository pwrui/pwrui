import { ComponentProps, PropsWithChildren, ReactElement, useEffect, useRef } from "react";
import { Button } from "./Button.js";
import { Card } from "./Card.js";
import { Icon, IconType } from "./Icon.js";

export function Popup({ children, className, icon, onClose, open, title, ...props }: PropsWithChildren<Omit<ComponentProps<"dialog">, "onClose" | "open" | "ref"> & { icon?: IconType, onClose: () => void, open: boolean }>): ReactElement {
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    if (open) {
      dialog.current?.showModal();
      return () => dialog.current?.close();
    }
  }, [open]);

  return <dialog
    className={`popup ${className ?? ""}`}
    aria-label={title}
    onClose={() => open && onClose()}
    onMouseDown={event => event.target === event.currentTarget && event.currentTarget.close()}
    {...props}
    ref={dialog}
  >
    <Card>
      <div className="popup-header">
        {icon && <Icon icon={icon} />}
        {title && <h2>{title}</h2>}
        <Button className="transparent" aria-label="Close" onClick={() => dialog.current?.close()}><Icon close /></Button>
      </div>
      <div className="popup-content">
        {children}
      </div>
    </Card>
  </dialog>;
}

Popup.displayName = "Popup";