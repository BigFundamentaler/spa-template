# Webpack 自定义 Loader 示例

这个目录包含了几个自定义 webpack loader 的基础示例，展示了如何创建和使用自定义 loader。

## 包含的 Loader

### 1. Simple Loader (`simple-loader.js`)
最基础的 loader 示例，为文件添加注释头。

**功能：**
- 在文件开头添加自定义注释
- 显示文件路径信息

**配置选项：**
- `prefix`: 自定义前缀注释（默认：`// Processed by simple-loader`）

### 2. Banner Loader (`banner-loader.js`)
为文件添加版权信息或横幅的 loader。

**功能：**
- 在文件顶部或底部添加横幅
- 支持选项验证

**配置选项：**
- `banner`: 横幅文本
- `position`: 位置（'top' 或 'bottom'）

### 3. Console Log Loader (`console-log-loader.js`)
自动为函数添加调试日志的 loader。

**功能：**
- 为函数定义自动添加 console.log
- 支持不同的日志级别
- 生产环境可选择移除

**配置选项：**
- `logLevel`: 日志级别（默认：'info'）
- `removeInProduction`: 生产环境是否移除（默认：false）

### 4. Async Loader (`async-loader.js`)
演示异步处理的 loader。

**功能：**
- 模拟异步处理过程
- 添加处理时间戳

**配置选项：**
- `delay`: 延迟时间（毫秒，默认：100）

## 使用方法

### 1. 配置 Webpack

在 `webpack.config.js` 中添加 `resolveLoader` 配置：

\`\`\`javascript
const { resolve } = require('path');

module.exports = {
  resolveLoader: {
    modules: [
      'node_modules',
      resolve(__dirname, 'loaders') // 自定义loader目录
    ]
  },
  // ...其他配置
};
\`\`\`

### 2. 在 Module Rules 中使用

\`\`\`javascript
module.exports = {
  module: {
    rules: [
      {
        test: /\\.example\\.js$/,
        use: [
          {
            loader: 'simple-loader',
            options: {
              prefix: '// 自定义处理过的文件'
            }
          }
        ]
      }
    ]
  }
};
\`\`\`

### 3. 链式使用多个 Loader

\`\`\`javascript
{
  test: /\\.multi\\.js$/,
  use: [
    // loader 执行顺序：从右到左，从下到上
    {
      loader: 'banner-loader',
      options: {
        banner: '// 最后处理',
        position: 'bottom'
      }
    },
    {
      loader: 'simple-loader',
      options: {
        prefix: '// 首先处理'
      }
    }
  ]
}
\`\`\`

## 测试文件

在 `src/test-files/` 目录中包含了各种测试文件：

- `example.example.js` - 测试 simple-loader
- `demo.banner.js` - 测试 banner-loader
- `functions.log.js` - 测试 console-log-loader
- `chain.multi.js` - 测试多个 loader 链式使用
- `delayed.async.js` - 测试异步 loader

## Loader 开发要点

### 1. 基本结构
\`\`\`javascript
module.exports = function(source) {
  // source 是输入的源代码字符串
  // this 是 webpack 的 loader context

  // 处理逻辑
  const result = processSource(source);

  // 返回处理后的结果
  return result;
};
\`\`\`

### 2. 获取选项
\`\`\`javascript
const options = this.getOptions() || {};
\`\`\`

### 3. 异步处理
\`\`\`javascript
module.exports = function(source) {
  const callback = this.async();

  // 异步操作
  setTimeout(() => {
    callback(null, result); // callback(error, result, sourceMap, meta)
  }, 100);
};
\`\`\`

### 4. 选项验证
\`\`\`javascript
const { validate } = require('schema-utils');

const schema = {
  type: 'object',
  properties: {
    // 定义选项schema
  }
};

validate(schema, options, { name: 'My Loader' });
\`\`\`

## 注意事项

1. **Loader 执行顺序**：从右到左，从下到上
2. **缓存**：Webpack 会缓存 loader 结果，开发时注意清除缓存
3. **错误处理**：使用 try-catch 包装处理逻辑
4. **性能**：避免复杂的正则表达式和大量的字符串操作
5. **兼容性**：确保 loader 与不同版本的 webpack 兼容

## 进阶功能

- **Source Map 支持**：返回 source map 以支持调试
- **依赖追踪**：使用 `this.addDependency()` 添加文件依赖
- **缓存优化**：使用 `this.cacheable()` 启用缓存
- **文件输出**：使用 `this.emitFile()` 输出额外文件