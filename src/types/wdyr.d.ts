// src/types/wdyr.d.ts
import React from 'react';

declare global {
  namespace JSX {
    interface ElementAttributesProperty {
      whyDidYouRender?: boolean | {
        logOnDifferentValues?: boolean;
        customName?: string;
        logOwnerReasons?: boolean;
      };
    }
  }
}

// 为React组件添加whyDidYouRender属性类型
declare module 'react' {
  interface FunctionComponent<P = {}> {
    whyDidYouRender?: boolean | {
      logOnDifferentValues?: boolean;
      customName?: string;
      logOwnerReasons?: boolean;
    };
  }
  
  interface Component<P = {}, S = {}> {
    whyDidYouRender?: boolean | {
      logOnDifferentValues?: boolean;
      customName?: string;
      logOwnerReasons?: boolean;
    };
  }
}

export {};