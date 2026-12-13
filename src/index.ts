import { WindowManager } from "./ui/WindowManager";
import { WindowCreator } from "./ui/WindowCreator";

async function main() {
	const windowManager = new WindowManager();
	const wc = new WindowCreator(windowManager);

	wc.createLogWindow();
	wc.createSignManagerWindow();
}

main();
