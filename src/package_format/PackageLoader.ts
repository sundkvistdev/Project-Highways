const PACKAGE_DIRECTORY_URL = new URL("public/packages/", window.location.origin);

export function resolvePathWithinBaseUrl(relativePath: string, base: string | URL): URL {
	const baseString = base.toString();
	const root = new URL(baseString.endsWith("/") ? baseString : `${baseString}/`);
	const normalizedInput = relativePath.replace(/^\/+/, "");
	const resolved = new URL(normalizedInput, root);

	if (resolved.origin != root.origin || !resolved.pathname.startsWith(root.pathname))
		throw new Error(`Path escapes base directory: ${relativePath}`);

	return resolved;
}

export class PackageLoader {
	private _packageCache: Map<string, Promise<URL>>;

	public constructor() {
		this._packageCache = new Map<string, Promise<URL>>();
	}

	private async _loadPackage(fileUrl: URL, filePath: string): Promise<URL> {
		const response = await fetch(fileUrl);

		if (!response.ok)
			throw new Error(`Failed to load package "${filePath}": ${response.status} ${response.statusText}`.trim())

		const blob = await response.blob();
		return new URL(URL.createObjectURL(blob));
	}

	public loadPackage(filePath: string): Promise<URL> {
		const fileUrl = resolvePathWithinBaseUrl(filePath, PACKAGE_DIRECTORY_URL);
		const cacheKey = fileUrl.href;

		const cachedPackage = this._packageCache.get(cacheKey);
		if (cachedPackage !== undefined)
			return cachedPackage;

		const loadPromise = this._loadPackage(fileUrl, filePath).catch((err: unknown) => {
			if (this._packageCache.get(cacheKey) === loadPromise) {
				this._packageCache.delete(cacheKey);
			}

			throw err;
		});

		this._packageCache.set(cacheKey, loadPromise);
		return loadPromise;
	}
}
