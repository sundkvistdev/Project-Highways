import { WindowManager } from "./ui/WindowManager";
import { WindowCreator } from "./ui/WindowCreator";
import { indexTest } from "./index.test";

async function main() {
	indexTest();

	const windowManager = new WindowManager();
	const wc = new WindowCreator(windowManager);

	wc.createLogWindow();
	wc.createSignManagerWindow();
}

main();
