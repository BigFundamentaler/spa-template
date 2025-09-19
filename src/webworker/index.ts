import { processData } from "./facade";

const controller = new AbortController();

export const runWebWorker = async () => {
    try {
        const data = new Float64Array(1_000_000).map((_, i) => i % 10);
        const result = await processData(data, { strategy: "auto", transfer: true, signal: controller.signal });
        console.log(result);
    } catch (e) {
        if (typeof e === "object" && e !== null && "name" in e && (e as any).name === "AbortError") {
            console.log("任务已取消");
        } else {
            console.error(e);
        }
    }
}
