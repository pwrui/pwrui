import { ComponentProps, FormEvent, ReactElement, ReactNode, useEffect, useMemo, useRef, useState } from "react";
import { Icon } from "./Icon.js";

type DropdownValue = string | number | boolean | object | null | undefined;

export type DropdownOption<Value extends DropdownValue> = {
	value: Value;
	label: ReactNode;
};

export function Dropdown<Value extends DropdownValue>({
	options,
	value = undefined,
	setValue = undefined,
	selectDefaultValue = true,
	captureInputs = false,
	defaultExpanded = false,
	filter = undefined,
	defaultFilter = undefined,
	defaultValue = undefined,
	displayAsList = false,
	readOnly = false,
	listDirection = "column",
	noOptionsMessage = <i>No options</i>,
	keyboardControls = undefined,
	name,
	ref,
	...props
}: {
	options: readonly DropdownOption<Value>[],
	value?: Value,
	setValue?: (value: Value) => void,
	selectDefaultValue?: boolean,
	captureInputs?: boolean,
	defaultExpanded?: boolean,
	filter?: string,
	defaultFilter?: string,
	defaultValue?: Value,
	displayAsList?: boolean,
	readOnly?: boolean,
	listDirection?: "row" | "column",
	noOptionsMessage?: ReactNode,
	keyboardControls?: boolean,
} & Omit<ComponentProps<"div">, "name" | "ref">
	& Pick<ComponentProps<"input">, "name" | "ref">
): ReactElement {
	const dropdown = useRef<HTMLDivElement>(null);
	const listRef = useRef<HTMLDivElement>(null);
	const [autoScroll, setAutoScroll] = useState(false);
	const [expanded, setExpanded] = useState(defaultExpanded);
	const [internalFilter, setInternalFilter] = useState<string | undefined>(filter ?? defaultFilter);
	const [uncontrolledValue, setUncontrolledValue] = useState<Value | undefined>(value ?? defaultValue);
	const internalValue = value ?? uncontrolledValue;

	useEffect(() => {
		setInternalFilter(filter);
	}, [filter]);

	const setValueBoth = (updateValue: Value) => {
		setValue?.(updateValue);
		setUncontrolledValue(updateValue);
	};

	useEffect(() => {
		if (selectDefaultValue && options.length && !options.some(option => option.value === internalValue)) {
			setValueBoth(options[0].value);
		}
	}, [options]);

	const prevExpanded = useRef(false);
	useEffect(() => {
		const list = listRef.current;
		if (expanded && list && autoScroll) {
			if (list.scrollHeight > list.clientHeight) {
				list.querySelector(".dropdown-item.active")?.scrollIntoView(expanded === prevExpanded.current ? { block: "nearest", behavior: "smooth" } : { block: "center", ["container" as keyof ScrollIntoViewOptions]: "nearest" });
				setAutoScroll(false);
			}
		}
		prevExpanded.current = expanded;
	}, [expanded, autoScroll]);

	useEffect(() => {
		if (readOnly) {
			setExpanded(false);
		}
	}, [readOnly]);

	const filteredOptions = useMemo(() => {
		if (!internalFilter) return options;

		const needles = internalFilter.toLocaleLowerCase().split(" ");

		return options.filter(option => {
			const labelIsString = typeof option.label === "string";
			const valueIsString = typeof option.value === "string";

			if (!labelIsString && !valueIsString) {
				return true;
			}

			const targetText = (labelIsString ? (option.label as string) : (option.value as string)).toLocaleLowerCase();
			return needles.every(needle => targetText.includes(needle));
		});
	}, [options, internalFilter]);

	const filteredOptionValuePreview = useMemo(() => {
		return internalFilter && internalValue !== undefined && !filteredOptions.some(option => option.value === internalValue) ? filteredOptions[0]?.value : undefined;
	}, [filteredOptions, internalValue]);

	useEffect(() => {
		if (!expanded && filter === undefined) {
			setInternalFilter(defaultFilter);
		}
		const keydownListener = (event: KeyboardEvent) => {
			if (keyboardControls !== false && (expanded || keyboardControls)) {
				if (!internalFilter && /^[a-z0-9äöüß ]$/i.test(event.key)) {
					setInternalFilter("");
				}
				switch (event.key) {
					case "ArrowDown":
					case "ArrowUp":
						event.preventDefault();
						if (filteredOptions.length === 0) return;
						const currentIndex = filteredOptions.findIndex(o => o.value === (filteredOptionValuePreview ?? internalValue));
						let nextIndex = 0;
						if (event.key === "ArrowDown") {
							nextIndex = currentIndex === -1 ? 0 : (currentIndex + 1) % filteredOptions.length;
						} else {
							nextIndex = currentIndex <= 0 ? filteredOptions.length - 1 : currentIndex - 1;
						}
						setValueBoth(filteredOptions[nextIndex].value);
						setAutoScroll(true);
						break;
					case "Enter":
						event.preventDefault();
						// [[fallthrough]];
					case "Tab":
						{
							const value = filteredOptionValuePreview ?? internalValue;
							if (value !== undefined) {
								setValueBoth(value);
								dropdown.current?.blur();
							}
						}
						break;
					default:
						break;
				}
			}
		};

		document.addEventListener("keydown", keydownListener);
		return () => {
			document.removeEventListener("keydown", keydownListener);
		};
	}, [expanded, internalValue, filteredOptionValuePreview, internalFilter, filteredOptions]);

	const longestLabels = useMemo(() => {
		const length = (label: ReactNode) => typeof label === "string" || typeof label === "number" ? String(label).length : 0;
		return options.map(option => option.label).sort((a, b) => length(b) - length(a)).slice(0, 10);
	}, [options]);

	const list = <div className={`dropdown-list dropdown-list-${listDirection}`}>
		<div {...(displayAsList ? props : {})}
			tabIndex={-1}
			ref={listRef}
			onMouseDown={event => {
				if (event.target === listRef.current) {
					event.preventDefault();
				}
				if (displayAsList && event.target instanceof HTMLElement) {
					const item = event.target.closest(".dropdown-item");
					if (item) {
						const index = item.getAttribute("data-option");
						if (index !== null) {
							const option = filteredOptions[parseInt(index, 10)];
							if (option) {
								setValueBoth(option.value);
							}
						}
					}
				}
			}}>
			{filteredOptions.length ? filteredOptions.map((option, index) => <div
				key={option.value?.toString()}
				tabIndex={-1}
				data-option={index}
				className={"dropdown-item" + (option.value == (filteredOptionValuePreview ?? internalValue) ? " active" : "")}
			>
				{option.label}
			</div>) : (noOptionsMessage && <div className="dropdown-item">{noOptionsMessage}</div>)}
		</div>
	</div>;

	return <>
		<input type="hidden" readOnly value={internalValue?.toString() ?? ""} name={name} ref={ref} />
		{displayAsList
			? list
			: <div
				{...props}
				className={`dropdown ${expanded ? "dropdown-expanded" : ""} ${readOnly ? "dropdown-read-only" : ""}`}
				ref={dropdown}
				tabIndex={readOnly ? undefined : 0}
				onFocus={() => (setExpanded(true), setAutoScroll(true))}
				onMouseDown={event => {
					props.onMouseDown?.(event);
					const focused = document.activeElement;
					const target = event.target as HTMLElement;
					// clicking outside of the list and filter input while focused collapses the dropdown
					if (focused instanceof HTMLElement && dropdown.current?.contains(focused) && !listRef.current?.contains(target) && target.tagName !== "INPUT") {
						event.preventDefault();
						focused.blur();
					}
				}}
				onBlur={event => {
					const target = event.relatedTarget;
					if (target && (target instanceof HTMLElement)) {
						const item = target.closest(".dropdown-item");
						if (item && listRef.current?.contains(item)) {
							const index = item.getAttribute("data-option");
							if (index !== null) {
								const option = filteredOptions[parseInt(index, 10)];
								if (option) {
									setValueBoth(option.value);
								}
							}
						}
					}
					setExpanded(false);
				}}
			>
				<div className="dropdown-value">
					<div className="dropdown-current">
						{options.length ? (
							!expanded || internalFilter === undefined ? options.find(option => option.value == internalValue)?.label : <><Icon search /><input type="text" autoFocus spellCheck={false} size={1} value={internalFilter} tabIndex={-1} enterKeyHint="done" {...{
								[captureInputs ? "onInputCapture" : "onInput"]: (event: FormEvent<HTMLInputElement>) => {
									if (captureInputs) {
										event.stopPropagation();
									}
									setInternalFilter(event.currentTarget.value);
								},
								[captureInputs ? "onKeyDownCapture" : "onKeyDown"]: (event: KeyboardEvent) => {
									if (event.key === "Enter") {
										if (captureInputs) {
											event.stopPropagation();
										}
										event.preventDefault();
										const value = filteredOptionValuePreview ?? internalValue;
										if (value !== undefined) {
											setValueBoth(value);
											(document.activeElement as HTMLElement).blur();
										}
									}
								}
							}} /></>
						) : noOptionsMessage}
					</div>
					<div className="dropdown-sizer" aria-hidden="true">
						{longestLabels.map((label, index) => <div key={index}>{label}</div>)}
					</div>
				</div>
				<Icon icon={`keyboard_arrow_${expanded ? "up" : "down"}`} className="dropdown-icon" />
				{list}
			</div>
		}
	</>;
}

Dropdown.displayName = "Dropdown";