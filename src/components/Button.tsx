import { Children, ComponentProps, isValidElement, MouseEvent, PropsWithChildren, ReactElement, useState } from "react";
import { Icon } from "./Icon.js";
import { Scheme } from "../style/index.js";

export function Button(props: PropsWithChildren<ComponentProps<"button"> & { onPress?: (event?: MouseEvent<HTMLButtonElement>) => void, scheme?: Scheme | "transparent" }>): ReactElement {
  const { className, onPress, children, scheme, ...otherProps } = props;
  const [ignorePress, setIgnorePress] = useState(false);
  const content = Children.toArray(children);
  const isSquare = content.length === 1 && isValidElement(content[0]) && content[0].type === Icon;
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
    className={`${scheme ? `scheme-${scheme}` : ""} ${isSquare ? "square-button" : ""} ${className ?? ""}`}
    type="button"
    {...otherProps}
  >
    {children}
  </button>;
}

Button.displayName = "Button";