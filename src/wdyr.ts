
// src/wdyr.ts
import React from 'react';

if (process.env.NODE_ENV === 'development') {
  const whyDidYouRender = require('@welldone-software/why-did-you-render');
  
  whyDidYouRender(React, {
    onlyLogs: true,
    titleColor: 'green',
    trackAllPureComponents: true,
    trackHooks: true,
  });
}

// 导出空对象确保模块正确导入
export {};