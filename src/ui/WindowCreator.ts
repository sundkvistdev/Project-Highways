import { WindowManager } from "./WindowManager";
import { Window } from "./Window";
import { SignEngine } from "../sign_engine/SignEngine";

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

	public async createSignManagerWindow(): Promise<Window> {
		const window = this._windowManager.createWindow({
			title: "Sign Manager",
			innerHTML: `
				<div style="display: flex; flex-direction: row;">
					<style>
						.-signmaker-grp {
							display: flex;
							flex-direction: column;
							margin: 0.25rem;
							padding: 0.25rem;
							border: 1px dashed #c0c0c0;
							gap: 0.25rem;
							
							& input {
								padding: 0 1rem;
								border: none;
								background-color: #f0f0f0;
								color: black;
								font-family: "Sans Serif Collection", "sans-serif";
								
								&:focus {
									background-color: #ffffff;
									outline: 0.125rem solid #c0c0c0;
								}
							}
							
							& button {
								padding: 0 1rem;
								border: none;
								background-color: #6354ff;
								color: white;
								font-family: "Sans Serif Collection", "sans-serif";
								
								&:hover {
									background-color: #3c32b6;
								}
								
								&:active {
									background-color: #251bab;
								}
							}
						}
						.-signmaker-bar {
							display: flex;
							flex-direction: row;
							gap: 0.25rem;
							
							& > * {
								min-width: 0;
								flex: 1 1;
							}
						}
					</style>
					<div>
						<canvas id="-signmaker-canvas" style="background-color: #000000" width="600" height="400"></canvas>
					</div>
					<div style="display: flex; flex-direction: column; overflow: clip scroll; max-width: 24rem; max-height: 48rem;">
						<div class="-signmaker-grp">
							<span>Common Tools</span>
							<button id="-signmaker-button-clear">Clear</button>
						</div>
					
						<div class="-signmaker-grp">
							<span>Text Creator</span>
							<div class="-signmaker-bar">
								<input id="-signmaker-input-text-x" placeholder="Text X">
								<input id="-signmaker-input-text-y" placeholder="Text Y">
							</div>
							<input id="-signmaker-input-text-color" placeholder="Text Color">
							<input id="-signmaker-input-text" placeholder="Text">
							<button id="-signmaker-button-create-text">Create Text</button>
						</div>
					
						<div class="-signmaker-grp">
							<span>Panel Creator</span>
							<div class="-signmaker-bar">
								<input id="-signmaker-input-panel-x" placeholder="Panel X">
								<input id="-signmaker-input-panel-y" placeholder="Panel Y">
								<button id="-signmaker-button-create-panel">Create Panel</button>
							</div>
						</div>
						
						<div class="-signmaker-grp">
							<span>Shield Creator</span>
							<div class="-signmaker-bar">
								<input id="-signmaker-input-shield-x" placeholder="Shield X">
								<input id="-signmaker-input-shield-y" placeholder="Shield Y">
								<button id="-signmaker-button-create-shield">Create Shield</button>
							</div>
						</div>
					</div>
				</div>
			`,
		});

		const windowEl = window.element;

		const canvas = windowEl.querySelector("#-signmaker-canvas") as HTMLCanvasElement;

		const ctx = canvas.getContext("2d");
		if (ctx === null)
			throw new Error("Canvas context inaccessible");

		const signEngine = new SignEngine(canvas);
		await signEngine.loadResourcesAsync();

		signEngine.drawSignPanel(10, 10, canvas.width - 10 * 2, canvas.height - 10 * 2);
		signEngine.drawText("INITIAL TEST - Passed.", 40, 40, 1.1);
		signEngine.drawText("Your signage is working.", 40, 100, 0.8);
		signEngine.drawUsRouteShield(50, 160, 0.8);
		signEngine.drawText("1", 95, 175, 2, "#000000");
		signEngine.drawUsRouteShield(232, 160, 0.8);
		signEngine.drawText("3", 265, 175, 2, "#000000");
		signEngine.drawUsRouteShield(438, 160, 0.8);
		signEngine.drawText("66", 447, 180, 1.8, "#000000");
		signEngine.drawAtlasGlyph("arrow_down", 62, 280);
		signEngine.drawAtlasGlyph("arrow_down", 245, 280);
		signEngine.drawAtlasGlyph("arrow_down", 450, 280);
		return window;
	}
}
