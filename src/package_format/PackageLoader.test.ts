import { normalizeFilePath } from "./PackageLoader";

const ASSERTION_FAILED_MESSAGE = "Assertion failed";

function didThrow(p: () => void): boolean {
	let threw = false;

	try {
		p();
	} catch {
		threw = true;
	}

	return threw;
}

export function testNormalizeFilePath() {
	if (normalizeFilePath("uv.json") !== "uv.json")
		throw new Error(ASSERTION_FAILED_MESSAGE);

	if (normalizeFilePath("a/b/c.json") !== "a/b/c.json")
		throw new Error(ASSERTION_FAILED_MESSAGE);

	if (!didThrow(() => {
		normalizeFilePath("a/./b");
	}))
		throw new Error(ASSERTION_FAILED_MESSAGE);

	if (!didThrow(() => {
		normalizeFilePath("a//b");
	}))
		throw new Error(ASSERTION_FAILED_MESSAGE);

	if (!didThrow(() => {
		normalizeFilePath("/a/b");
	}))
		throw new Error(ASSERTION_FAILED_MESSAGE);

	if (!didThrow(() => {
		normalizeFilePath("a/b/");
	}))
		throw new Error(ASSERTION_FAILED_MESSAGE);

	if (!didThrow(() => {
		normalizeFilePath("a\\b");
	}))
		throw new Error(ASSERTION_FAILED_MESSAGE);

	if (!didThrow(() => {
		normalizeFilePath("C:/a");
	}))
		throw new Error(ASSERTION_FAILED_MESSAGE);

	if (!didThrow(() => {
		normalizeFilePath("../a");
	}))
		throw new Error(ASSERTION_FAILED_MESSAGE);

	if (!didThrow(() => {
		normalizeFilePath("a/../../b");
	}))
		throw new Error(ASSERTION_FAILED_MESSAGE);

	if (!didThrow(() => {
		normalizeFilePath("a/../b");
	}))
		throw new Error(ASSERTION_FAILED_MESSAGE);

	if (!didThrow(() => {
		normalizeFilePath("a/%2e%2e/b");
	}))
		throw new Error(ASSERTION_FAILED_MESSAGE);

	if (!didThrow(() => {
		normalizeFilePath("");
	}))
		throw new Error(ASSERTION_FAILED_MESSAGE);
}
