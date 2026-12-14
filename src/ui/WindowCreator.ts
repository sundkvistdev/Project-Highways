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
				<div style="display: flex; flex-direction: row; padding: 1rem;">
					<style>
						.-signmaker-grp {
							display: flex;
							flex-direction: column;
							margin: 0.25rem;
							padding: 0.25rem;
							border: 1px solid #c0c0c0;
							box-shadow: 0.25rem 0.25rem rgba(0, 0, 0, 0.2);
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
								
								&.-signmaker-risky {
									background-color: #ff5454;
									
									&:hover {
										background-color: #b63232;
									}
									
									&:active {
										background-color: #ab1b1b;
									}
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
						.-signmaker-abar {
							display: flex;
							flex-direction: row;
							justify-content: space-between;
							
							& > button.icon {
								color: #000000 !important;
								
								&:hover {
									color: #ffffff !important;
								}
							}
						}
						.-signmaker-label {
							display: flex;
							flex-direction: row;
							& > span {
								flex: 0 1;
								padding: 0 0.5rem;
							}
							& > *:not(span) {
								flex: 1 0;
							}
						}
						.-signmaker-prop-table {
							display: grid;
							grid-template-columns: auto 1fr;
							column-gap: 1rem;
							row-gap: 0.25rem;
							
							& > span {
								padding-inline-start: 0.5rem;
								text-align: end;
							}
						}
					</style>
					<div>
						<canvas id="-signmaker-canvas" style="background-color: #000000" width="600" height="400"></canvas>
					</div>
					<div style="display: flex; flex-direction: column; overflow: clip scroll; max-width: 24rem; max-height: 48rem;">
						<div class="-signmaker-grp">
							<div class="-signmaker-abar">
								<h3>Common Tools</h3>
								<button class="icon collapse"></button>
							</div>
							<button class="-signmaker-risky" id="-signmaker-button-clear">Clear</button>
						</div>
					
						<div class="-signmaker-grp">
							<div class="-signmaker-abar">
								<h3>Text Creator</h3>
								<button class="icon collapse"></button>
							</div>
							<div class="-signmaker-prop-table">
								<span>X</span><input id="-signmaker-input-text-x" placeholder="Text X"
									type="number" step="5" value="75">
								<span>Y</span><input id="-signmaker-input-text-y" placeholder="Text Y"
									type="number" step="5" value="75">
								<span>Scale</span><input id="-signmaker-input-text-scale" placeholder="Text Scale"
									type="number" min="0" max="8" step="0.125" value="1">
								<span>Color</span><input id="-signmaker-input-text-color" placeholder="Text Color"
									type="color" value="#ffffff">
								<span>Text</span><input id="-signmaker-input-text" placeholder="Text"
									type="text" value="Route 66">
							</div>
							<button id="-signmaker-button-text-create">Create Text</button>
						</div>
					
						<div class="-signmaker-grp">
							<div class="-signmaker-abar">
								<h3>Panel Creator</h3>
								<button class="icon collapse"></button>
							</div>
							<div class="-signmaker-prop-table">
								<span>X</span><input id="-signmaker-input-panel-x" placeholder="Panel X"
									type="number" step="5" value="50">
								<span>Y</span><input id="-signmaker-input-panel-y" placeholder="Panel Y"
									type="number" step="5" value="50">
								<span>Width</span><input id="-signmaker-input-panel-width" placeholder="Panel Width"
									type="number" min="0" step="5" value="400">
								<span>Height</span><input id="-signmaker-input-panel-height" placeholder="Panel Height"
									type="number" min="0" step="5" value="300">
							</div>
							<button id="-signmaker-button-panel-create">Create Panel</button>
						</div>
						
						<div class="-signmaker-grp">
							<div class="-signmaker-abar">
								<h3>Shield Creator</h3>
								<button class="icon collapse"></button>
							</div>
							<div class="-signmaker-prop-table">
								<span>X</span><input id="-signmaker-input-shield-x" placeholder="Shield X"
									type="number" step="5" value="0">
								<span>Y</span><input id="-signmaker-input-shield-y" placeholder="Shield Y"
									type="number" step="5" value="0">
								<span>Scale</span><input id="-signmaker-input-shield-scale" placeholder="Shield Scale"
									type="number" min="0" max="8" step="0.125" value="1">
							</div>
							<button id="-signmaker-button-shield-create">Create Shield</button>
						</div>
					</div>
				</div>
			`,
		});

		const windowEl = window.element;
		const elements = {
			buttonClear: windowEl.querySelector("#-signmaker-button-clear") ,

			inputTextX: windowEl.querySelector("#-signmaker-input-text-x"),
			inputTextY: windowEl.querySelector("#-signmaker-input-text-y"),
			inputTextScale: windowEl.querySelector("#-signmaker-input-text-scale"),
			inputTextColor: windowEl.querySelector("#-signmaker-input-text-color"),
			inputText: windowEl.querySelector("#-signmaker-input-text"),
			buttonTextCreate: windowEl.querySelector("#-signmaker-button-text-create"),

			inputPanelX: windowEl.querySelector("#-signmaker-input-panel-x"),
			inputPanelY: windowEl.querySelector("#-signmaker-input-panel-y"),
			inputPanelWidth: windowEl.querySelector("#-signmaker-input-panel-width"),
			inputPanelHeight: windowEl.querySelector("#-signmaker-input-panel-height"),
			buttonPanelCreate: windowEl.querySelector("#-signmaker-button-panel-create"),

			inputShieldX: windowEl.querySelector("#-signmaker-input-shield-x"),
			inputShieldY: windowEl.querySelector("#-signmaker-input-shield-y"),
			inputShieldScale: windowEl.querySelector("#-signmaker-input-shield-scale"),
			buttonShieldCreate: windowEl.querySelector("#-signmaker-button-shield-create"),
		};

		const canvas = windowEl.querySelector("#-signmaker-canvas") as HTMLCanvasElement;

		const ctx = canvas.getContext("2d");
		if (ctx === null)
			throw new Error("Canvas context inaccessible");

		const signEngine = new SignEngine(canvas);
		await signEngine.loadResourcesAsync();

		if (elements.buttonClear instanceof HTMLButtonElement)
			elements.buttonClear.onclick = () => {
				ctx.clearRect(0, 0, canvas.width, canvas.height);
			};

		if (elements.buttonTextCreate instanceof HTMLButtonElement)
			elements.buttonTextCreate.onclick = () => {
				const args = {
					x: elements.inputTextX instanceof HTMLInputElement ? elements.inputTextX.valueAsNumber : 0,
					y: elements.inputTextY instanceof HTMLInputElement ? elements.inputTextY.valueAsNumber : 0,
					scale: elements.inputTextScale instanceof HTMLInputElement ? elements.inputTextScale.valueAsNumber : 1,
					color: elements.inputTextColor instanceof HTMLInputElement ? elements.inputTextColor.value : undefined,
					text: elements.inputText instanceof HTMLInputElement ? elements.inputText.value : "",
				};

				signEngine.drawText(args.text, args.x, args.y, args.scale, args.color);
			};

		if (elements.buttonPanelCreate instanceof HTMLButtonElement)
			elements.buttonPanelCreate.onclick = () => {
				const args = {
					x: elements.inputPanelX instanceof HTMLInputElement ? elements.inputPanelX.valueAsNumber : 0,
					y: elements.inputPanelY instanceof HTMLInputElement ? elements.inputPanelY.valueAsNumber : 0,
					w: elements.inputPanelWidth instanceof HTMLInputElement ? elements.inputPanelWidth.valueAsNumber : 0,
					h: elements.inputPanelHeight instanceof HTMLInputElement ? elements.inputPanelHeight.valueAsNumber : 0,
				};

				signEngine.drawSignPanel(args.x, args.y, args.w, args.h);
			};

		if (elements.buttonShieldCreate instanceof HTMLButtonElement)
			elements.buttonShieldCreate.onclick = () => {
				const args = {
					x: elements.inputShieldX instanceof HTMLInputElement ? elements.inputShieldX.valueAsNumber : 0,
					y: elements.inputShieldY instanceof HTMLInputElement ? elements.inputShieldY.valueAsNumber : 0,
					scale: elements.inputShieldScale instanceof HTMLInputElement ? elements.inputShieldScale.valueAsNumber : 1,
				};

				signEngine.drawUsRouteShield(args.x, args.y, args.scale);
			};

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
