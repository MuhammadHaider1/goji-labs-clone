import { RuntimeLoader } from "@rive-app/canvas";

// Both canvas animations use the locally bundled runtime, including its fallback.
RuntimeLoader.setWasmUrl(new URL("@rive-app/canvas/rive.wasm", import.meta.url).href);
RuntimeLoader.setWasmFallbackUrl(new URL("@rive-app/canvas/rive_fallback.wasm", import.meta.url).href);

export { Alignment, Fit, Layout, Rive } from "@rive-app/canvas";
