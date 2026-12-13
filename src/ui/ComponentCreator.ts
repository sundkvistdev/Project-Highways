export interface ComponentCreatorProps<
	T extends keyof HTMLElementTagNameMap = keyof HTMLElementTagNameMap,
> {
	tagName: T,
	className?: string;
	id?: string;
	props?: Partial<HTMLElementTagNameMap[T]>;
	children?: ReadonlyArray<ComponentCreator<keyof HTMLElementTagNameMap>>;
}

export class ComponentCreator<
	T extends keyof HTMLElementTagNameMap = keyof HTMLElementTagNameMap,
> {
	private readonly _element: HTMLElementTagNameMap[T];

	public constructor(props: ComponentCreatorProps<T>) {
		const element = document.createElement(props.tagName);
		if (props.className !== undefined)
			element.className = props.className;

		if (props.id !== undefined)
			element.id = props.id;

		Object.assign(element, props.props);

		if (props.children !== undefined)
			for (const child of props.children)
				element.appendChild(child.build());

		this._element = element;
	}

	public static flow<T extends keyof HTMLElementTagNameMap = "div">(
		props?: Omit<ComponentCreatorProps<T>, "tagName" | "children"> & { tagName?: T },
		...children: ReadonlyArray<ComponentCreator>
	): ComponentCreator<T> {
		const tagName = (props?.tagName ?? "div") as T;
		return new this<T>({
			...props,
			tagName,
			children,
		});
	}

	public build(): HTMLElement {
		return this._element;
	}
}
