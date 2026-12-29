import { ComponentProps, CSSProperties, PropsWithChildren, ReactElement, ReactNode } from "react";
import { Icon } from "./Icon.js";

export function Spinner({ children, className, delayMs = 0, error, fullscreen = false, style, visible = true, ...props }: PropsWithChildren<ComponentProps<"div"> & { delayMs?: number, error?: ReactNode, fullscreen?: boolean, visible?: boolean }>): ReactElement {
	return <div
		className={`spinner ${visible ? "" : "hidden"} ${fullscreen ? "fullscreen" : ""} ${error ? "error" : ""} ${className ?? ""}`}
		style={{ "--spinner-delay": `${delayMs}ms`, ...style } as CSSProperties}
		{...props}
	>
		{error
			? <>
				<Icon warning />
				<span>
					{error}
				</span>
			</>
			: <svg xmlns="http://www.w3.org/2000/svg" xmlnsXlink="http://www.w3.org/1999/xlink" viewBox="0 0 48 48">
				<circle cx={24} cy={24} r={20} />
			</svg>
		}
	</div>;
}

Spinner.displayName = "Spinner";