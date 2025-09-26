/**
 * 简单的自定义loader示例
 * 这个loader会在文件内容前添加一个注释
 */
module.exports = function(source) {
  // this 指向 webpack 的 loader context
  const options = this.getOptions() || {};

  // 获取文件路径
  const resourcePath = this.resourcePath;

  // 获取配置选项
  const prefix = options.prefix || '// Processed by simple-loader';

  // 在源码前添加注释
  const result = `${prefix}\n// File: ${resourcePath}\n${source}`;

  // 返回处理后的内容
  return result;
};