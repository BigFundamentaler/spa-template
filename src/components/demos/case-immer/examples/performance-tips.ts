/**
 * Immer 性能优化技巧和最佳实践
 */
import { produce, current, freeze, setAutoFreeze, enableMapSet } from 'immer';

// 启用 Map 和 Set 支持
enableMapSet();

// 1. 避免不必要的对象创建
interface LargeState {
  users: Array<{ id: number; name: string; metadata: Record<string, any> }>;
  settings: Record<string, any>;
  cache: Map<string, any>;
}

// ❌ 错误：每次都创建新对象
const inefficientUpdate = (state: LargeState, userId: number, name: string) => {
  return produce(state, draft => {
    draft.users = draft.users.map(user =>
      user.id === userId
        ? { ...user, name } // 这会为所有用户创建新对象
        : user
    );
  });
};

// ✅ 正确：只修改需要更新的对象
const efficientUpdate = (state: LargeState, userId: number, name: string) => {
  return produce(state, draft => {
    const user = draft.users.find(u => u.id === userId);
    if (user) {
      user.name = name; // 直接修改，Immer 只会为这个对象创建副本
    }
  });
};

// 2. 批量操作优化
// ❌ 错误：多次调用 produce
const inefficientBatchUpdate = (state: LargeState, updates: Array<{ id: number; name: string }>) => {
  let newState = state;
  updates.forEach(update => {
    newState = efficientUpdate(newState, update.id, update.name);
  });
  return newState;
};

// ✅ 正确：单次 produce 内完成所有更新
const efficientBatchUpdate = (state: LargeState, updates: Array<{ id: number; name: string }>) => {
  return produce(state, draft => {
    updates.forEach(update => {
      const user = draft.users.find(u => u.id === update.id);
      if (user) {
        user.name = update.name;
      }
    });
  });
};

// 3. 大数组操作优化
interface DataState {
  items: Array<{ id: number; value: string; processed: boolean }>;
  totalProcessed: number;
}

// ✅ 高效的大数组过滤
const efficientFilter = (state: DataState, predicate: (item: DataState['items'][0]) => boolean) => {
  return produce(state, draft => {
    // 使用原地过滤而不是创建新数组
    let writeIndex = 0;
    for (let readIndex = 0; readIndex < draft.items.length; readIndex++) {
      if (predicate(draft.items[readIndex])) {
        if (writeIndex !== readIndex) {
          draft.items[writeIndex] = draft.items[readIndex];
        }
        writeIndex++;
      }
    }
    draft.items.length = writeIndex;
  });
};

// ✅ 高效的大数组排序
const efficientSort = (state: DataState, compareFn: (a: any, b: any) => number) => {
  return produce(state, draft => {
    draft.items.sort(compareFn); // 原地排序
  });
};

// 4. 使用 current() 进行性能优化
const optimizedComplexUpdate = (state: LargeState) => {
  return produce(state, draft => {
    // 使用 current() 获取当前快照进行复杂计算
    const currentUsers = current(draft.users);
    const activeUserCount = currentUsers.filter(u => u.metadata.active).length;

    // 基于计算结果更新状态
    if (activeUserCount > 100) {
      draft.settings.userLimitReached = true;
    }

    // 避免在循环中反复访问 draft 属性
    const cacheMap = current(draft.cache);
    draft.users.forEach(user => {
      if (cacheMap.has(`user_${user.id}`)) {
        user.metadata.cached = true;
      }
    });
  });
};

// 5. 条件更新优化
const conditionalUpdate = (state: LargeState, condition: boolean, updates: any) => {
  if (!condition) {
    return state; // 提前返回，避免不必要的 produce 调用
  }

  return produce(state, draft => {
    // 只在条件满足时执行更新
    Object.assign(draft.settings, updates);
  });
};

// 6. 使用 Map 和 Set 优化查找
interface OptimizedState {
  userMap: Map<number, { id: number; name: string }>;
  activeUserIds: Set<number>;
  userList: Array<{ id: number; name: string }>; // 保留数组用于展示
}

const createOptimizedState = (users: Array<{ id: number; name: string }>): OptimizedState => {
  return {
    userMap: new Map(users.map(user => [user.id, user])),
    activeUserIds: new Set(users.map(u => u.id)),
    userList: users
  };
};

const optimizedUserUpdate = (state: OptimizedState, userId: number, name: string) => {
  return produce(state, draft => {
    // O(1) 查找而不是 O(n)
    const user = draft.userMap.get(userId);
    if (user) {
      user.name = name;

      // 同步更新数组中的对应项
      const listUser = draft.userList.find(u => u.id === userId);
      if (listUser) {
        listUser.name = name;
      }
    }
  });
};

// 7. 内存使用优化
class ImmerStateManager<T> {
  private state: T;
  private readonly maxHistorySize = 10;
  private history: T[] = [];

  constructor(initialState: T) {
    this.state = initialState;
    // 冻结初始状态以防止意外修改
    freeze(initialState, true);
  }

  update(updater: (draft: T) => void): T {
    const newState = produce(this.state, updater);

    // 限制历史记录大小以避免内存泄漏
    this.history.push(this.state);
    if (this.history.length > this.maxHistorySize) {
      this.history.shift();
    }

    this.state = newState;
    return newState;
  }

  getState(): T {
    return this.state;
  }

  clearHistory(): void {
    this.history = [];
  }
}

// 8. 性能监控工具
const measureImmerPerformance = <T>(
  state: T,
  updater: (draft: T) => void,
  label: string = 'Immer Update'
): T => {
  const start = performance.now();

  const result = produce(state, updater);

  const end = performance.now();
  console.log(`${label} took ${(end - start).toFixed(2)}ms`);

  return result;
};

// 9. 自定义性能优化的 produce 包装器
const createOptimizedProduce = <T>() => {
  let lastState: T;
  let lastResult: T;
  let lastUpdaterString: string;

  return (state: T, updater: (draft: T) => void): T => {
    // 简单的缓存机制（仅作示例，实际使用需要更复杂的缓存策略）
    const updaterString = updater.toString();

    if (state === lastState && updaterString === lastUpdaterString) {
      return lastResult;
    }

    const result = produce(state, updater);

    lastState = state;
    lastResult = result;
    lastUpdaterString = updaterString;

    return result;
  };
};

// 10. 大型状态树分块处理
interface LargeAppState {
  users: LargeState;
  products: { items: any[]; categories: any[] };
  orders: { current: any[]; history: any[] };
  ui: { theme: string; layout: any };
}

// 分别更新不同的状态分支
const updateUsersBranch = (state: LargeAppState, userUpdater: (draft: LargeState) => void) => {
  return produce(state, draft => {
    userUpdater(draft.users);
  });
};

const updateProductsBranch = (state: LargeAppState, productUpdater: (draft: LargeAppState['products']) => void) => {
  return produce(state, draft => {
    productUpdater(draft.products);
  });
};

// 11. 性能测试套件
export const runPerformanceTests = () => {
  const largeArray = Array.from({ length: 10000 }, (_, i) => ({
    id: i,
    name: `User ${i}`,
    active: Math.random() > 0.5,
    metadata: { score: Math.random() * 100 }
  }));

  const initialState: LargeState = {
    users: largeArray,
    settings: {},
    cache: new Map()
  };

  console.log('Running performance tests...');

  // 测试单个用户更新
  measureImmerPerformance(
    initialState,
    draft => {
      const user = draft.users.find(u => u.id === 5000);
      if (user) user.name = 'Updated User';
    },
    'Single user update'
  );

  // 测试批量更新
  measureImmerPerformance(
    initialState,
    draft => {
      draft.users.forEach((user, index) => {
        if (index < 1000) {
          user.metadata.score += 10;
        }
      });
    },
    'Batch update (1000 items)'
  );

  // 测试数组过滤
  measureImmerPerformance(
    { items: largeArray.map(u => ({ ...u, processed: false })), totalProcessed: 0 },
    draft => {
      draft.items = draft.items.filter(item => item.active);
    },
    'Array filtering'
  );
};

// 12. 最佳实践总结
export const bestPractices = {
  // 1. 直接修改而不是重新赋值
  directModification: (state: any, id: number, value: any) =>
    produce(state, draft => {
      const item = draft.items.find((i: any) => i.id === id);
      if (item) {
        item.value = value; // ✅ 直接修改
        // draft.items = draft.items.map(...) // ❌ 避免这样做
      }
    }),

  // 2. 使用提前返回避免不必要的处理
  earlyReturn: (state: any, shouldUpdate: boolean) => {
    if (!shouldUpdate) return state;
    return produce(state, draft => {
      // 更新逻辑
    });
  },

  // 3. 批量操作在单个 produce 中完成
  batchOperations: (state: any, operations: any[]) =>
    produce(state, draft => {
      operations.forEach(op => {
        // 执行操作
      });
    }),

  // 4. 使用适当的数据结构
  useRightDataStructure: {
    // 频繁查找 -> Map
    // 唯一值集合 -> Set
    // 有序列表 -> Array
    // 嵌套对象 -> 普通对象
  }
};

export {
  ImmerStateManager,
  measureImmerPerformance,
  createOptimizedProduce,
  runPerformanceTests
};