import { Window, WindowProperties } from "./Window";

export class WindowManager {
	private _root: Element;
	private _windows: Window[];

	public constructor() {
		const root = document.querySelector("#root");
		if (root === null)
			throw new Error("Root not available");
		this._root = root;
		this._windows = [];
	}

	private _updateZIndices() {
		for (let i = 0; i < this._windows.length; i++) {
			const window = this._windows[i];
			window.zIndex = i + 100;
		}
	}

	public createWindow(properties: WindowProperties): Window {
		properties.windowManager = this;
		const window = new Window(properties);
		this._windows.push(window);
		this._updateZIndices();
		this._root.appendChild(window.element);
		return window;
	}

	public focusWindow(window: Window) {
		if (!this._windows.includes(window))
			return;
		this._windows.push(...this._windows.splice(this._windows.indexOf(window), 1));
		this._updateZIndices();
	}

	public closeWindow(window: Window) {
		if (!this._windows.includes(window))
			return;
		window.removeElement();
		this._root.removeChild(window.element);
		const index = this._windows.indexOf(window);
		if (index !== -1)
			this._windows.splice(index, 1);
	}
}
