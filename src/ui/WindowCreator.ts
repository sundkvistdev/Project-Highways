import { WindowManager } from "./WindowManager";
import { Window } from "./Window";

let logsHooked = false;
function hookLogs(
	log?: (...data: any[]) => void,
	warn?: (...data: any[]) => void,
	error?: (...data: any[]) => void,
) {
	if (logsHooked)
		return;

	const peLog = console.log;
	const peWarn = console.warn;
	const peError = console.error;

	function customLog(...data: any[]) {
		if (typeof log === "function")
			log(...data);
		peLog(...data);
	}

	function customWarn(...data: any[]) {
		if (typeof warn === "function")
			warn(...data);
		peWarn(...data);
	}

	function customError(...data: any[]) {
		if (typeof error === "function")
			error(...data);
		peError(...data);
	}

	console.log = customLog;
	console.warn = customWarn;
	console.error = customError;

	logsHooked = true;
}

export class WindowCreator {
	private _windowManager: WindowManager;

	public constructor(windowManager: WindowManager) {
		this._windowManager = windowManager;
	}

	public createLogWindow(): Window {
		const window = this._windowManager.createWindow({
			title: "Log",
			innerHTML: `
				<div
					class="--logbox"
					style="
					display: flex;
					flex-direction: column-reverse;
					min-width: 16rem;
					min-height: 24rem;
					gap: 0;
					padding: 0.5rem;
					">
				</div>
			`,
		});

		const el = window.element;
		const logBoxEl = el.querySelector(".--logbox");

		if (logBoxEl === null)
			throw new Error("Could not resolve log box element");

		const logUpdate = (logData: any[], type: "log" | "warn" | "error") =>  {
			const logItemEl = document.createElement("div");
			logItemEl.innerHTML = `
				<span style="color: ${{
					log: "#000000",
					warn: "#ffaa00",
					error: "#ff0000"
				}[type]}; border-top: 1px solid #c0c0c0;">${logData.map(d => {
					try {
						return typeof d === "object" && d !== null ? JSON.stringify(d) : String(d);
					} catch {
						return String(d);
					}
				}).join(" ")}</span>
			`;
			logBoxEl.appendChild(logItemEl);
		}

		hookLogs(
			(...data) => logUpdate(data, "log"),
			(...data) => logUpdate(data, "warn"),
			(...data) => logUpdate(data, "error"),
		);

		console.log("Logs hooked.");

		return window;
	}
}
