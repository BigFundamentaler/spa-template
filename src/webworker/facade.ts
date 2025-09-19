// facade.ts - 多策略数据处理门面
// 提供统一的数据处理接口，根据数据大小和环境能力自动选择最优处理策略

/** 输入数据类型 */
type InputData = any;
/** 输出数据类型 */
type OutputData = any;

/** 全局 Worker 实例，单例模式 */
let worker: Worker | null = null;

/**
 * 获取 Web Worker 实例（单例模式）
 * @returns Worker 实例
 */
function getWorker(): Worker {
  if (!worker) {
    // 创建 ES Module 类型的 Worker
    worker = new Worker(new URL("./worker.js", import.meta.url), { type: "module" });
  }
  return worker;
}

/**
 * 检测当前环境是否支持 WebAssembly
 * @returns 是否支持 WASM
 */
function supportsWasm() {
  return typeof WebAssembly === "object";
}

/**
 * 多策略数据处理主入口
 * 根据配置和数据特征自动选择最优处理策略：sync/worker/wasm
 * 
 * @param input 待处理的输入数据
 * @param options 处理选项
 * @param options.strategy 处理策略：auto(自动选择)/sync(同步)/worker(Web Worker)/wasm(WebAssembly)
 * @param options.signal 用于取消操作的 AbortSignal
 * @param options.transfer 是否启用 Transferable 零拷贝传输
 * @param options.version 算法版本标识
 * @returns 处理结果
 */
export async function processData(
  input: InputData,
  options: {
    strategy?: "auto" | "sync" | "worker" | "wasm";
    signal?: AbortSignal;
    transfer?: boolean;
    version?: string;
  } = {}
): Promise<OutputData> {
  const { strategy = "auto", signal, transfer = true, version = "v1" } = options;

  // 统一标准化输入数据格式
  const payload = { input, version };

  // 检查是否已被取消
  if (signal?.aborted) throw new DOMException("Aborted", "AbortError");

  // 自动策略选择逻辑
  const pick = (() => {
    if (strategy !== "auto") return strategy;
    
    // 策略选择优先级：
    // 1. 有 WASM 支持且数据量大 -> wasm (最优性能)
    // 2. 数据量大但无 WASM -> worker (避免阻塞主线程)
    // 3. 数据量小 -> sync (减少通信开销)
    if (supportsWasm() && isLarge(payload)) return "wasm";
    if (isLarge(payload)) return "worker";
    return "sync";
  })();

  // 取消监听器（仅对异步策略有效）
  let onAbort: (() => void) | null = null;

  try {
    // 同步处理策略：直接在主线程处理
    if (pick === "sync") {
      return coreCompute(payload);
    }

    // WebAssembly 处理策略：高性能计算
    if (pick === "wasm") {
      return wasmCompute(payload, { signal });
    }

    // Web Worker 处理策略：后台线程处理大数据
    const w = getWorker();
    const reqId = crypto.randomUUID(); // 生成唯一请求ID

    const msg: any = { type: "TASK", reqId, payload };

    // 零拷贝传输：收集可传输对象（ArrayBuffer等）
    const transferables: Transferable[] = [];
    if (transfer && hasTransferables(input)) {
      collectTransferables(input, transferables);
    }    

    return await new Promise((resolve, reject) => {
      // Worker 消息处理
      const onMessage = (ev: MessageEvent) => {
        const { type, reqId: rid, result, error } = ev.data || {};
        if (rid !== reqId) return; // 忽略其他请求的响应
        
        w.removeEventListener("message", onMessage);
        if (type === "RESULT") resolve(result);
        else if (type === "ERROR") reject(new Error(error?.message || "Worker error"));
      };

      // Worker 错误处理
      const onError = (e: ErrorEvent) => {
        w.removeEventListener("message", onMessage);
        reject(e.error || new Error(e.message));
      };

      w.addEventListener("message", onMessage);
      w.addEventListener("error", onError, { once: true });

      // 设置取消逻辑：向 Worker 发送取消消息
      onAbort = () => {
        w.postMessage({ type: "CANCEL", reqId });
      };
      signal?.addEventListener("abort", onAbort, { once: true });

      // 发送任务到 Worker（带零拷贝传输）
      w.postMessage(msg, transferables);
    });
  } finally {
    // 清理取消监听器
    if (onAbort) signal?.removeEventListener("abort", onAbort);
  }
}

/**
 * 粗粒度判断数据是否属于"大数据"
 * 用于决定是否使用异步处理策略
 * @param payload 数据负载
 * @returns 是否为大数据
 */
function isLarge(payload: any) {
  try {
    // 简易启发式判断：数组长度超过阈值认为是大数据
    if (Array.isArray(payload.input)) return payload.input.length > 50_000;
    return false;
  } catch { 
    return false; 
  }
}

/**
 * 核心计算逻辑（同步版本）
 * 用于小数据的同步处理和其他策略的兜底实现
 * @param input 输入数据
 * @param version 算法版本
 * @returns 计算结果
 */
function coreCompute({ input, version }: { input: any; version: string }): any {
  // TODO: 替换为你的具体算法实现
  if (Array.isArray(input)) {
    // 示例：数组聚合统计
    let sum = 0;
    for (let i = 0; i < input.length; i++) {
      sum += Number(input[i] || 0);
    }
    return { 
      version, 
      sum, 
      count: input.length, 
      avg: sum / input.length 
    };
  }
  return { version, value: input };
}

/**
 * WebAssembly 计算通道（可选实现）
 * 提供最高性能的计算能力
 * @param payload 数据负载
 * @param signal 取消信号
 * @returns 计算结果
 */
async function wasmCompute(payload: any, { signal }: { signal?: AbortSignal }) {
  // TODO: 集成你的 WASM 模块调用
  // 这里先用同步版本作为占位实现
  if (signal?.aborted) throw new DOMException("Aborted", "AbortError");
  return coreCompute(payload);
}

/**
 * 检查数据是否包含可传输对象（用于零拷贝优化）
 * @param x 待检查的数据
 * @returns 是否包含可传输对象
 */
function hasTransferables(x: any): boolean {
  return x instanceof ArrayBuffer || 
         ArrayBuffer.isView(x) || 
         (Array.isArray(x) && x.some(hasTransferables));
}

/**
 * 收集数据中的可传输对象（用于零拷贝传输）
 * @param x 数据对象
 * @param acc 收集器数组
 */
function collectTransferables(x: any, acc: Transferable[]) {
  if (x instanceof ArrayBuffer) {
    acc.push(x);
  } else if (ArrayBuffer.isView(x)) {
    acc.push(x.buffer);
  } else if (Array.isArray(x)) {
    x.forEach(child => collectTransferables(child, acc));
  }
}