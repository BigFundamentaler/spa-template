/**
 * 异步Loader示例 - 模拟异步处理
 */
module.exports = function(source) {
  // 获取异步回调函数
  const callback = this.async();
  const options = this.getOptions() || {};
  const delay = options.delay || 100;

  // 模拟异步操作
  setTimeout(() => {
    try {
      const timestamp = new Date().toISOString();
      const result = `// Processed asynchronously at ${timestamp}\n${source}`;

      // 调用callback: callback(error, result, sourceMap, meta)
      callback(null, result);
    } catch (error) {
      callback(error);
    }
  }, delay);
};