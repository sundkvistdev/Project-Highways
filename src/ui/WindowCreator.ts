import { WindowManager } from "./WindowManager";
import { Window } from "./Window";
import { loadImage, loadJson } from "../sign_engine/SignUtils";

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
					<div>
						<canvas id="-signmanager-canvas" style="background-color: #000000" width="600" height="400"></canvas>
					</div>
					<div style="display: flex; flex-direction: column">
						<input id="-signmanager-input-text" type="text" placeholder="TEXT"/>
						<button id="-signmanager-button-show-text">Show Text</button>
						<button id="-signmanager-button-clear">Clear</button>
						<label>
							<input id="-signmanager-checkbox-show-outlines" type="checkbox"/>
							Show Outlines
						</label>
					</div>
				</div>
			`,
		});

		const windowEl = window.element;

		const canvas = windowEl.querySelector("#-signmanager-canvas") as HTMLCanvasElement;
		const inputText = windowEl.querySelector("#-signmanager-input-text") as HTMLInputElement;
		const buttonShowText = windowEl.querySelector("#-signmanager-button-show-text") as HTMLButtonElement;
		const buttonClear = windowEl.querySelector("#-signmanager-button-clear") as HTMLButtonElement;
		const checkboxShowOutlines = windowEl.querySelector("#-signmanager-checkbox-show-outlines") as HTMLInputElement;

		const ctx = canvas.getContext("2d");

		if (ctx === null)
			throw new Error("Sign establisher canvas failed to load");

		const uv = await loadJson(new URL("packages/hwy_sprites/uv.json", globalThis.location.origin)) as Partial<Record<string, UvDef>>;

		const fallbackUv = {
			x: 0, y: 0, w: 0, h: 0, baseline: null,
		} satisfies UvDef;

		const entry = (key: string): [string, UvDef] => [
			key,
			uv[key] ?? fallbackUv,
		];

		const fixedMap: Partial<Record<string, UvDef>> = Object.fromEntries([
			entry("panel_green_border_tall"),
			..."0123456789".split("").map(entry),
			..."abcdefghijklmnopqrstuvwxyz".split("").map(entry),
			..."ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("").map(entry),
			entry("arrow_down"),
			entry("comma"),
			entry("period"),
			entry("hyphen"),
		]);

		const atl = await loadImage(new URL("packages/hwy_sprites/packed_atlas.png", globalThis.location.origin));

		const renderUv = (...e: UvEnt[]) => {
			for (let i = 0; i < e.length; i++) {
				const ent = e[i];
				const uv = fixedMap[ent.k] ?? fallbackUv;
				ctx.drawImage(
					atl,
					uv.x,
					uv.y,
					uv.w,
					uv.h,
					ent.x,
					ent.y,
					ent.w ?? 16,
					ent.h ?? 16,
				);
			}
		};

		let showOutlines = false;
		const renderText = (text: string) => {
			const chars = text.split("");
			const lheight = 20;
			let acc = 0;
			for (let i = 0; i < chars.length; i++) {
				let k;
				switch (chars[i]) {
					case ",":
						k = "comma";
						break;
					case ".":
						k = "period";
						break;
					case "-":
						k = "hyphen";
						break;
					case " ":
						k = "space";
						break;
					default:
						k = chars[i];
						break;
				}
				if (fixedMap[k] === undefined)
					console.warn(`uv not loaded: ${k}`)
				const uv = fixedMap[k] ?? fallbackUv;
				const x = acc;
				const y = lheight * 2 - (uv.baseline ?? 0);
				const w = k !== "space" ? uv.w : 10;
				const h = uv.h;
				renderUv({
					k, x, y, w, h,
				});
				if (showOutlines) {
					ctx.strokeStyle = "#ff00ff";
					ctx.lineWidth = 1;
					ctx.strokeRect(x, y, w, h);
				}
				acc += w;
			}
		};

		buttonShowText.onclick = () => {
			showOutlines = checkboxShowOutlines.checked;
			renderText(inputText.value);
		};

		buttonClear.onclick = () => {
			ctx.clearRect(0, 0, canvas.width, canvas.height);
		};

		renderText("INITIAL TEST - Passed.");

		return window;
	}
}

interface UvDef {
	x: number;
	y: number;
	w: number;
	h: number;
	baseline: number | null;
}

interface UvEnt {
	k: string;
	x: number;
	y: number;
	w?: number;
	h?: number;
}
