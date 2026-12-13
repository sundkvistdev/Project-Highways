export function loadImage(url: URL): Promise<HTMLImageElement> {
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

		image.src = url.href;
	});
}

export async function loadJson(url: URL): Promise<unknown> {
	const resp = await fetch(url);

	if (!resp.ok)
		throw new Error(`Failed to load JSON resource: "${url.href}"`);

	return await resp.json();
}
