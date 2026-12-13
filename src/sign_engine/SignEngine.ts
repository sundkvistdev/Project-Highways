import { loadImage, loadJson } from "./SignUtils";

const ATLAS_URL = new URL("packages/hwy_sprites/packed_atlas.png", globalThis.location.href);
const UV_URL = new URL("packages/hwy_sprites/uv.json", globalThis.location.href);

const CHAR_TO_KEY: Partial<Record<string, string>> = {
	".": "period",
	",": "comma",
	"-": "hyphen",
	" ": "space",
};

const fallbackUv: AtlasGlyphUV = {
	x: 0, y: 0,
	w: 0, h: 0,
	baseline: null,
};

export interface AtlasGlyphUV {
	x: number;
	y: number;
	w: number;
	h: number;
	baseline: number | null;
}

export class SignEngine {
	private _canvas: HTMLCanvasElement;
	private _ctx: CanvasRenderingContext2D;
	private _oCanvas: HTMLCanvasElement;
	private _oCtx: CanvasRenderingContext2D;
	private _atlas?: HTMLImageElement;
	private _uv?: Partial<Record<string, AtlasGlyphUV>>

	public constructor(canvas: HTMLCanvasElement) {
		this._canvas = canvas;
		const ctx = canvas.getContext("2d");
		if (ctx === null)
			throw new Error("Could not obtain canvas context");
		this._ctx = ctx;
		const oCanvas = document.createElement("canvas");
		const oCtx = oCanvas.getContext("2d");
		if (oCtx === null)
			throw new Error("Could not obtain offscreen canvas context");
		this._oCanvas = oCanvas;
		this._oCtx = oCtx;
	}

	public async loadResourcesAsync() {
		this._atlas = await loadImage(ATLAS_URL);
		this._uv = await loadJson(UV_URL) as Partial<Record<string, AtlasGlyphUV>>;
	}

	private _tintOffscreen(
		source: CanvasImageSource,
		sx: number,
		sy: number,
		sw: number,
		sh: number,
		color: string,
	) {
		this._oCanvas.width = Math.max(1, Math.round(sw));
		this._oCanvas.height = Math.max(1, Math.round(sh));

		this._oCtx.drawImage(
			source,
			sx,
			sy,
			sw,
			sh,
			0,
			0,
			this._oCanvas.width,
			this._oCanvas.height,
		);
		this._oCtx.globalCompositeOperation = "source-in";
		this._oCtx.fillStyle = color;
		this._oCtx.fillRect(0, 0, this._oCanvas.width, this._oCanvas.height);
	}

	public drawSignPanel(x: number, y: number, w: number, h: number) {
		if (this._atlas === undefined || this._uv === undefined)
			throw new Error("Atlas and/or UV not loaded");

		const greenPanelUv = this._uv["panel_green"];
		if (greenPanelUv === undefined)
			throw new Error("Green Panel UV not found");

		this._ctx.drawImage(
			this._atlas,
			greenPanelUv.x,
			greenPanelUv.y,
			greenPanelUv.w,
			greenPanelUv.h,
			x, y,
			w, h,
		);
	}

	public drawUsRouteShield(x: number, y: number, scale: number) {
		if (this._atlas === undefined || this._uv === undefined)
			throw new Error("Atlas and/or UV not loaded");

		const usRouteShieldUv = this._uv["shield_us"];
		if (usRouteShieldUv === undefined)
			throw new Error("US Route Shield UV not found");

		this._ctx.drawImage(
			this._atlas,
			usRouteShieldUv.x,
			usRouteShieldUv.y,
			usRouteShieldUv.w,
			usRouteShieldUv.h,
			x,
			y,
			usRouteShieldUv.w * scale,
			usRouteShieldUv.h * scale,
		);
	}

	public drawInterstateShield(x: number, y: number, scale: number) {
		if (this._atlas === undefined || this._uv === undefined)
			throw new Error("Atlas and/or UV not loaded");

		const interstateShieldUv = this._uv["shield_interstate"];
		if (interstateShieldUv === undefined)
			throw new Error("US Interstate Shield UV not found");

		this._ctx.drawImage(
			this._atlas,
			interstateShieldUv.x,
			interstateShieldUv.y,
			interstateShieldUv.w,
			interstateShieldUv.h,
			x,
			y,
			interstateShieldUv.w * scale,
			interstateShieldUv.h * scale,
		);
	}

	public drawAtlasGlyph(key: string, x: number, y: number, w?: number, h?: number, tint?: string) {
		if (this._atlas === undefined || this._uv === undefined)
			throw new Error("Atlas and/or UV not loaded");

		const uv = this._uv[key];
		if (uv === undefined)
			throw new Error("Glyph not found: " + key);

		if (tint !== undefined)
			this._tintOffscreen(
				this._atlas,
				uv.x, uv.y,
				uv.w, uv.h,
				tint,
			);

		this._ctx.drawImage(
			tint !== undefined ? this._oCanvas : this._atlas,
			uv.x, uv.y,
			uv.w, uv.h,
			x, y,
			w ?? uv.w, h ?? uv.h,
		);
	}

	public drawText(text: string, x: number, y: number, scale: number, color?: string) {
		if (this._atlas === undefined || this._uv === undefined)
			throw new Error("Atlas and/or UV not loaded");

		const chars = text.split("");
		const lheight = 20;
		const spaceWidth = 12;
		let acc = 0;

		for (let i = 0; i < chars.length; i++) {
			const char = chars[i];
			let ctk = CHAR_TO_KEY[char];
			const uvKey = ctk !== undefined ? ctk : char;
			let uv = this._uv[uvKey] ?? fallbackUv;

			if (uv === undefined)
				console.warn(`UV unavailable for: ${uvKey}`);

			if (uvKey === "space") {
				acc += spaceWidth;
				continue;
			}

			const dest = {
				x: x + acc,
				y: y + lheight * 2 - (uv.baseline ?? 0),
				w: uv.w * scale,
				h: uv.h * scale,
			};

			if (color !== undefined) {
				this._tintOffscreen(
					this._atlas,
					uv.x, uv.y,
					uv.w, uv.h,
					color,
				);
				this._ctx.drawImage(
					this._oCanvas,
					0, 0,
					this._oCanvas.width, this._oCanvas.height,
					dest.x, dest.y,
					dest.w, dest.h,
				);
			} else {
				this._ctx.drawImage(
					this._atlas,
					uv.x, uv.y,
					uv.w, uv.h,
					dest.x, dest.y,
					dest.w ?? uv.w, dest.h ?? uv.h,
				);
			}

			acc += dest.w;
		}
	}
}
