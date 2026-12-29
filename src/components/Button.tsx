import { ComponentProps, MouseEvent, PropsWithChildren, ReactElement, useState } from "react";
import { Scheme } from "../style/index.js";

export function Button(props: PropsWithChildren<ComponentProps<"button"> & { onPress?: (event?: MouseEvent<HTMLButtonElement>) => void, scheme?: Scheme | "transparent" }>): ReactElement {
  const { className, onPress, children, scheme, ...otherProps } = props;
  const [ignorePress, setIgnorePress] = useState(false);
  return <button
    onMouseDown={(event: MouseEvent<HTMLButtonElement>) => {
      if (event.button === 0 && onPress) {
        event.stopPropagation();
        setIgnorePress(true);
        onPress(event);
      }
    }}
    onMouseUp={() => {

    }}
    onClick={(event: MouseEvent<HTMLButtonElement>) => {
      if (onPress) {
        event.stopPropagation();
        if (!ignorePress) {
          onPress(event);
        }
        setIgnorePress(false);
      }
    }}
    className={`${scheme ? `scheme-${scheme}` : ""} ${className ?? ""}`}
    type="button"
    {...otherProps}
  >
    {children}
  </button>;
}

Button.displayName = "Button";