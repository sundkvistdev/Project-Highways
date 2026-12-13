export function loadImage(src: URL): Promise<HTMLImageElement> {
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

export function loadJson(src: URL): Promise<unknown> {
	return new Promise<unknown>(async (resolve, reject) => {
		const resp = await fetch(src);
		if (!resp.ok) {
			reject(resp.status);
			return;
		}
		resolve(resp.json());
	});
}
