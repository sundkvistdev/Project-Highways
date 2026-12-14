const PACKAGE_DIRECTORY_URL = new URL("public/packages/", globalThis.location.origin);

export function resolvePathWithinBaseUrl(relativePath: string, base: string | URL): URL {
	const baseString = base.toString();
	const root = new URL(baseString.endsWith("/") ? baseString : `${baseString}/`);
	const normalizedInput = relativePath.replace(/^\/+/, "");
	const resolved = new URL(normalizedInput, root);

	if (resolved.origin != root.origin || !resolved.pathname.startsWith(root.pathname))
		throw new Error(`Path escapes base directory: ${relativePath}`);

	return resolved;
}

const MAX_PATH_LENGTH = 1024;
const MAX_PATH_PARTS = 64;

export function normalizeFilePath(path: string): string {
	if (path.length === 0)
		throw new Error(`Empty path`);
	if (path.length > MAX_PATH_LENGTH)
		throw new Error(`Path too long: ${path}`);
	if (path.includes("\0"))
		throw new Error(`Path contains null byte`);
	if (path.includes("\\"))
		throw new Error(`Path contains backslashes: ${path}`);
	if (path.includes(":"))
		throw new Error(`Path contains colon: ${path}`);
	if (path.includes("%"))
		throw new Error(`Path contains percent encoding: ${path}`);
	if (path.startsWith("/"))
		throw new Error(`Path is absolute: ${path}`);
	if (path.endsWith("/"))
		throw new Error(`Path ends with slash: ${path}`);

	const parts = path.split("/");
	if (parts.length > MAX_PATH_PARTS)
		throw new Error(`Too many segments: ${path}`);

	const out: Array<string> = [];

	for (let i = 0; i < parts.length; i++) {
		const part = parts[i];

		if (part === "" || part === ".")
			throw new Error(`Path not normalized: ${path}`);

		if (part === "..") {
			if (out.length === 0)
				throw new Error(`Path escapes root: ${path}`);

			out.pop();
			continue;
		}

		if (part.length === 0 || part.charCodeAt(0) < 32)
			throw new Error(`Invalid segment: ${path}`);

		out.push(part);
	}

	if (out.length === 0)
		throw new Error(`Path resolves to root, file expected: ${path}`);

	const cleanPath = out.join("/");

	if (cleanPath !== path)
		throw new Error(`Path is not normalized, use ${cleanPath} instead of ${path}`);

	return cleanPath;
}

export function resolveRelativeFilePath(baseFilePath: string, relativeFilePath: string): string {
	const cleanBasePath = normalizeFilePath(baseFilePath);
	const cleanRelativePath = relativeFilePath;

	if (cleanRelativePath.startsWith("/"))
		throw new Error(`Relative path absolute: ${relativeFilePath}`);

	const slashIndex = cleanBasePath.lastIndexOf("/");
	const directoryPath = slashIndex === -1 ? "" : cleanBasePath.slice(0, slashIndex);
	const joinedPath = directoryPath === "" ?  cleanRelativePath : directoryPath + "/" + cleanRelativePath;

	return normalizeFilePath(joinedPath);
}

export function resolveFilePathUrl(baseUrl: URL, filePath: string): URL {
	const cleanPath = normalizeFilePath(filePath);
	const baseString = baseUrl.toString();
	const rootPath = new URL(baseString.endsWith("/") ? baseString : baseString + "/");
	const url = new URL(cleanPath, rootPath);

	if (url.origin !== rootPath.origin)
		throw new Error(`Path escapes base origin: ${filePath}`);

	if (!url.pathname.startsWith(rootPath.pathname))
		throw new Error(`Path escapes base directory: ${filePath}`);

	return url;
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
