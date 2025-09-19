// worker.js (ESM)
let controllers = new Map(); // 可选：支持取消

self.onmessage = async (ev) => {
  const { type, reqId, payload } = ev.data || {};

  if (type === "CANCEL") {
    const ctrl = controllers.get(reqId);
    if (ctrl) ctrl.abort();
    return;
  }

  if (type === "TASK") {
    const ctrl = new AbortController();
    controllers.set(reqId, ctrl);

    try {
      const result = await heavyCompute(payload, { signal: ctrl.signal });
      postMessage({ type: "RESULT", reqId, result });
    } catch (err) {
      postMessage({ type: "ERROR", reqId, error: { message: (err && err.message) || String(err) } });
    } finally {
      controllers.delete(reqId);
    }
  }
};

// 这里写真正的重计算逻辑（可细分成多个函数/算法版本）
async function heavyCompute({ input, version }, { signal }) {
  // 示例：模拟重计算
  if (signal?.aborted) throw new DOMException("Aborted", "AbortError");

  if (Array.isArray(input)) {
    // 假装很重：批量处理 + 让出事件循环
    let sum = 0;
    const chunk = 10000;
    for (let i = 0; i < input.length; i++) {
      sum += Number(input[i] || 0);
      if (i % chunk === 0) {
        if (signal?.aborted) throw new DOMException("Aborted", "AbortError");
        await Promise.resolve(); // 让出一次
      }
    }
    return { version, sum, count: input.length, avg: sum / input.length };
  }

  return { version, value: input };
}
