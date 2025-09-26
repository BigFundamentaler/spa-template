const { resolve } = require('path');

/**
 * 自定义Loader使用示例配置
 * 这个配置展示了如何在webpack中使用自定义loader
 */
module.exports = {
  // resolveLoader用于配置loader的查找规则
  resolveLoader: {
    // 指定loader的查找目录
    modules: [
      'node_modules',
      resolve(__dirname, '../loaders') // 我们的自定义loader目录
    ]
  },

  module: {
    rules: [
      // 示例1: 为所有.js文件使用simple-loader
      {
        test: /\.example\.js$/,
        use: [
          {
            loader: 'simple-loader',
            options: {
              prefix: '// 这个文件被simple-loader处理过'
            }
          }
        ]
      },

      // 示例2: 为特定文件使用banner-loader
      {
        test: /\.banner\.js$/,
        use: [
          {
            loader: 'banner-loader',
            options: {
              banner: '/*!\n * Copyright (c) 2024 Your Company\n * Licensed under MIT\n */',
              position: 'top'
            }
          }
        ]
      },

      // 示例3: 链式使用多个loader
      {
        test: /\.multi\.js$/,
        use: [
          // loader的执行顺序是从右到左，从下到上
          {
            loader: 'banner-loader',
            options: {
              banner: '// Final processing step',
              position: 'bottom'
            }
          },
          {
            loader: 'simple-loader',
            options: {
              prefix: '// First processing step'
            }
          }
        ]
      },

      // 示例4: 开发环境使用console-log-loader
      {
        test: /\.log\.js$/,
        use: [
          {
            loader: 'console-log-loader',
            options: {
              logLevel: 'debug',
              removeInProduction: true
            }
          }
        ]
      },

      // 示例5: 使用异步loader
      {
        test: /\.async\.js$/,
        use: [
          {
            loader: 'async-loader',
            options: {
              delay: 50 // 50ms延迟
            }
          }
        ]
      },

      // 示例6: 条件使用loader
      {
        test: /\.conditional\.js$/,
        use: [
          {
            loader: 'banner-loader',
            options: {
              banner: process.env.NODE_ENV === 'development'
                ? '// Development Build'
                : '// Production Build',
              position: 'top'
            }
          }
        ]
      }
    ]
  }
};