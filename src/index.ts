import { WindowManager } from "./ui/WindowManager";
import { WindowCreator } from "./ui/WindowCreator";

async function main() {
	const windowManager = new WindowManager();
	for (let i = 0; i < 5; i++)
		windowManager.createWindow({
			title: `Window ${i}`,
		});

	const el = windowManager.createWindow({
		title: "Sign Establisher",
		innerHTML: `
			<canvas id="signEstablisherCanvas" style="background-color: #000000"
			width="600"
			height="400"></canvas>
		`,
	}).element;

	const wc = new WindowCreator(windowManager);
	wc.createLogWindow();

	const canvas = el.querySelector("#signEstablisherCanvas") as HTMLCanvasElement;
	const ctx = canvas.getContext("2d");

	if (ctx === null)
		throw new Error("Sign establisher canvas failed to load");

	function loadImage(src: URL): Promise<HTMLImageElement> {
		return new Promise<HTMLImageElement>((resolve, reject) => {
			const image = new Image();
			image.onload = () => {
				resolve(image);
				return;
			};
			image.onerror = (event, source, lineno, colno, error) => {
				reject(error);
				return;
			};
			image.src = src.href;
		});
	}

	function loadJson(src: URL): Promise<unknown> {
		return new Promise<unknown>(async (resolve, reject) => {
			const resp = await fetch(src);
			if (!resp.ok) {
				reject(resp.status);
				return;
			}
			resolve(resp.json());
		});
	}

	const uv = await loadJson(new URL("packages/hwy_sprites/uv.json", window.location.origin));
	uvTest: {
		if (uv === null || uv === undefined || typeof uv !== "object")
			break uvTest;
		const jsonText = JSON.stringify(uv, undefined, 4);
		windowManager.createWindow({
			title: "UV Content",
			innerHTML: `
				<textarea style="max-height: 32rem; overflow: scroll">${jsonText}</textarea>
			`,
		});
	}

	ctx.drawImage(
		await loadImage(new URL("packages/hwy_sprites/packed_atlas.png", window.location.origin)),
		0, 0,
		canvas.width, canvas.height,
	);


}

main();
