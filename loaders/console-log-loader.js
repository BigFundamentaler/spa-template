/**
 * Console Log Loader - 自动为函数添加console.log
 */
module.exports = function(source) {
  const options = this.getOptions() || {};
  const logLevel = options.logLevel || 'info';

  // 如果在生产环境，可以选择不添加console.log
  if (process.env.NODE_ENV === 'production' && options.removeInProduction) {
    return source;
  }

  // 简单的正则匹配函数定义，并添加console.log
  const result = source.replace(
    /function\s+(\w+)\s*\([^)]*\)\s*{/g,
    (match, functionName) => {
      return `${match}\n  console.${logLevel}('Entering function: ${functionName}');`;
    }
  );

  // 为箭头函数也添加log
  const finalResult = result.replace(
    /const\s+(\w+)\s*=\s*\([^)]*\)\s*=>\s*{/g,
    (match, functionName) => {
      return `${match}\n  console.${logLevel}('Entering arrow function: ${functionName}');`;
    }
  );

  return finalResult;
};