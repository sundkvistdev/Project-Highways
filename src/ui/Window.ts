import { WindowManager } from "./WindowManager";

export interface WindowProperties {
	windowManager?: WindowManager;
	title: string;
	innerHTML?: string;
}

const DYNAMIC_TAGS = new Set([
	"BUTTON",
	"INPUT",
	"TEXTAREA",
	"SELECT",
	"A",
]);

export class Window {
	private _windowManager: WindowManager;
	private _element: HTMLDivElement;
	private _isDragging: boolean;
	private _dragOffsetX: number;
	private _dragOffsetY: number;
	private _titleBar: HTMLDivElement;

	public get element() {
		return this._element;
	}

	public set zIndex(value: number) {
		this._element.style.zIndex = `${value}`;
	}

	public constructor(properties: WindowProperties) {
		if (properties.windowManager === undefined)
			throw new Error("Window Manager reference required");
		this._windowManager = properties.windowManager;
		this._element = document.createElement("div");
		this._isDragging = false;
		this._dragOffsetX = 0;
		this._dragOffsetY = 0;
		this._element.className = "window";

		const titleBar = document.createElement("div");
		titleBar.className = "title-bar";
		titleBar.addEventListener("pointerdown", (this._handlePointerDown = this._handlePointerDown.bind(this)));
		titleBar.addEventListener("pointermove", (this._handlePointerMove = this._handlePointerMove.bind(this)));
		titleBar.addEventListener("pointerup", (this._handlePointerUp = this._handlePointerUp.bind(this)));

		const leftSection = document.createElement("div");
		leftSection.className = "left-section";

		const titleSpan = document.createElement("span");
		titleSpan.textContent = properties.title;

		leftSection.appendChild(titleSpan);
		titleBar.appendChild(leftSection);

		const rightSection = document.createElement("div");
		rightSection.className = "right-section";

		const closeButton = document.createElement("button");
		closeButton.className = "icon close";
		closeButton.addEventListener("click", () => this._windowManager.closeWindow(this));

		rightSection.appendChild(closeButton);
		titleBar.appendChild(rightSection);

		this._element.appendChild(titleBar);
		this._titleBar = titleBar;

		const content = document.createElement("div");
		if (properties.innerHTML === undefined)
			content.className = "empty";
		else
			content.innerHTML = properties.innerHTML;

		this._element.appendChild(content);
		this._element.tabIndex = -1;
		this._element.addEventListener("focusin", () => {
			this._windowManager.focusWindow(this);
		});
	}

	private _handlePointerDown(ev: PointerEvent) {
		if (this._isDragging || !(ev.target instanceof Element))
			return;

		if (DYNAMIC_TAGS.has(ev.target.tagName))
			return;

		const clientRect = this._element.getBoundingClientRect();
		this._dragOffsetX = ev.clientX - clientRect.left;
		this._dragOffsetY = ev.clientY - clientRect.top;

		this._titleBar.setPointerCapture(ev.pointerId);
		this._isDragging = true;
	}

	private _handlePointerMove(ev: PointerEvent) {
		if (!this._isDragging)
			return;

		this._element.style.left = `${ev.clientX - this._dragOffsetX}px`;
		this._element.style.top = `${ev.clientY - this._dragOffsetY}px`;
	}

	private _handlePointerUp(ev: PointerEvent) {
		if (!this._isDragging)
			return;

		this._titleBar.releasePointerCapture(ev.pointerId);
		this._isDragging = false;
	}

	public removeElement() {
		this._titleBar.removeEventListener("pointerdown", this._handlePointerDown);
		this._titleBar.removeEventListener("pointermove", this._handlePointerMove);
		this._titleBar.removeEventListener("pointerup", this._handlePointerUp);
		this._element.remove();
	}

	public close() {
		this._windowManager.closeWindow(this);
	}
}
