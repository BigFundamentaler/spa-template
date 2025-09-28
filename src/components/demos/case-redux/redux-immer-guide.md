# Redux 配合 Immer 深度使用指南

## 概述

Immer 是一个强大的不可变状态管理库，它通过使用 JavaScript Proxy 和 Copy-on-Write 技术，让我们能够以可变的方式编写代码，同时保持数据的不可变性。在 Redux 中使用 Immer 可以大大简化 reducer 的编写，让状态更新变得更加直观和易于维护。

## 基础概念

### 1. Immer 核心原理

```javascript
import { produce } from 'immer';

// 传统 Redux reducer
const traditionalReducer = (state = initialState, action) => {
  switch (action.type) {
    case 'UPDATE_USER':
      return {
        ...state,
        users: state.users.map(user =>
          user.id === action.payload.id
            ? { ...user, ...action.payload.data }
            : user
        )
      };
    default:
      return state;
  }
};

// 使用 Immer 的 reducer
const immerReducer = produce((draft, action) => {
  switch (action.type) {
    case 'UPDATE_USER':
      const user = draft.users.find(u => u.id === action.payload.id);
      if (user) {
        Object.assign(user, action.payload.data);
      }
      break;
  }
});
```

### 2. Draft 状态概念

在 Immer 中，`draft` 是当前状态的可变代理对象，你可以直接修改它，Immer 会自动处理不可变性。

## 安装和配置

```bash
npm install @reduxjs/toolkit immer
# 或者
yarn add @reduxjs/toolkit immer
```

## 深度使用案例

### 1. 基础 Slice 配置

```javascript
import { createSlice } from '@reduxjs/toolkit';

const userSlice = createSlice({
  name: 'users',
  initialState: {
    list: [],
    loading: false,
    selectedUser: null,
    filters: {
      status: 'all',
      department: '',
      searchTerm: ''
    }
  },
  reducers: {
    // 使用 Immer 直接修改状态
    addUser: (state, action) => {
      state.list.push(action.payload);
    },

    updateUser: (state, action) => {
      const { id, data } = action.payload;
      const user = state.list.find(u => u.id === id);
      if (user) {
        Object.assign(user, data);
      }
    },

    removeUser: (state, action) => {
      state.list = state.list.filter(u => u.id !== action.payload);
    },

    setFilters: (state, action) => {
      Object.assign(state.filters, action.payload);
    },

    setLoading: (state, action) => {
      state.loading = action.payload;
    }
  }
});
```

### 2. 复杂嵌套状态管理

```javascript
const projectSlice = createSlice({
  name: 'projects',
  initialState: {
    projects: [],
    currentProject: null,
    tasks: {}
  },
  reducers: {
    addProject: (state, action) => {
      const project = action.payload;
      state.projects.push(project);
      // 初始化项目的任务列表
      state.tasks[project.id] = [];
    },

    updateProjectSettings: (state, action) => {
      const { projectId, settings } = action.payload;
      const project = state.projects.find(p => p.id === projectId);
      if (project) {
        if (!project.settings) {
          project.settings = {};
        }
        Object.assign(project.settings, settings);
      }
    },

    addTaskToProject: (state, action) => {
      const { projectId, task } = action.payload;
      if (!state.tasks[projectId]) {
        state.tasks[projectId] = [];
      }
      state.tasks[projectId].push(task);
    },

    updateTaskStatus: (state, action) => {
      const { projectId, taskId, status } = action.payload;
      const tasks = state.tasks[projectId];
      if (tasks) {
        const task = tasks.find(t => t.id === taskId);
        if (task) {
          task.status = status;
          task.updatedAt = new Date().toISOString();
        }
      }
    },

    moveTaskBetweenProjects: (state, action) => {
      const { taskId, fromProjectId, toProjectId } = action.payload;

      // 从源项目移除任务
      const fromTasks = state.tasks[fromProjectId];
      const taskIndex = fromTasks.findIndex(t => t.id === taskId);
      if (taskIndex !== -1) {
        const [task] = fromTasks.splice(taskIndex, 1);

        // 添加到目标项目
        if (!state.tasks[toProjectId]) {
          state.tasks[toProjectId] = [];
        }
        task.projectId = toProjectId;
        state.tasks[toProjectId].push(task);
      }
    }
  }
});
```

### 3. 数组操作的高级用法

```javascript
const todoSlice = createSlice({
  name: 'todos',
  initialState: {
    items: [],
    categories: []
  },
  reducers: {
    // 批量操作
    batchUpdateTodos: (state, action) => {
      const { ids, updates } = action.payload;
      state.items.forEach(todo => {
        if (ids.includes(todo.id)) {
          Object.assign(todo, updates);
        }
      });
    },

    // 排序操作
    reorderTodos: (state, action) => {
      const { oldIndex, newIndex } = action.payload;
      const [movedItem] = state.items.splice(oldIndex, 1);
      state.items.splice(newIndex, 0, movedItem);

      // 更新位置索引
      state.items.forEach((item, index) => {
        item.position = index;
      });
    },

    // 条件性操作
    toggleTodosInCategory: (state, action) => {
      const { categoryId, completed } = action.payload;
      state.items
        .filter(todo => todo.categoryId === categoryId)
        .forEach(todo => {
          todo.completed = completed;
        });
    },

    // 嵌套数组操作
    addSubtask: (state, action) => {
      const { todoId, subtask } = action.payload;
      const todo = state.items.find(t => t.id === todoId);
      if (todo) {
        if (!todo.subtasks) {
          todo.subtasks = [];
        }
        todo.subtasks.push(subtask);
      }
    }
  }
});
```

### 4. 异步操作与 createAsyncThunk

```javascript
import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';

// 异步 thunk
export const fetchUserProfile = createAsyncThunk(
  'user/fetchProfile',
  async (userId, { rejectWithValue }) => {
    try {
      const response = await api.getUserProfile(userId);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response.data);
    }
  }
);

const userSlice = createSlice({
  name: 'user',
  initialState: {
    profile: null,
    loading: false,
    error: null,
    cache: {}
  },
  reducers: {
    clearError: (state) => {
      state.error = null;
    },

    updateProfileField: (state, action) => {
      const { field, value } = action.payload;
      if (state.profile) {
        state.profile[field] = value;
      }
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchUserProfile.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchUserProfile.fulfilled, (state, action) => {
        state.loading = false;
        state.profile = action.payload;
        // 缓存用户数据
        state.cache[action.payload.id] = action.payload;
      })
      .addCase(fetchUserProfile.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  }
});
```

### 5. 中间件与 Immer 的结合

```javascript
import { createListenerMiddleware } from '@reduxjs/toolkit';

const listenerMiddleware = createListenerMiddleware();

// 监听特定 action 并执行副作用
listenerMiddleware.startListening({
  actionCreator: userSlice.actions.updateUser,
  effect: async (action, listenerApi) => {
    // 可以安全地访问当前状态
    const state = listenerApi.getState();

    // 执行副作用
    try {
      await api.updateUser(action.payload);

      // 可以 dispatch 其他 actions
      listenerApi.dispatch(
        userSlice.actions.setLastUpdated(new Date().toISOString())
      );
    } catch (error) {
      listenerApi.dispatch(
        userSlice.actions.setError(error.message)
      );
    }
  }
});
```

## 性能优化技巧

### 1. 避免不必要的重新渲染

```javascript
// 使用 createSelector 优化选择器
import { createSelector } from '@reduxjs/toolkit';

const selectTodos = (state) => state.todos.items;
const selectFilter = (state) => state.todos.filter;

const selectFilteredTodos = createSelector(
  [selectTodos, selectFilter],
  (todos, filter) => {
    switch (filter) {
      case 'completed':
        return todos.filter(todo => todo.completed);
      case 'active':
        return todos.filter(todo => !todo.completed);
      default:
        return todos;
    }
  }
);
```

### 2. 分片状态管理

```javascript
// 将大型状态分解为多个 slice
const rootReducer = combineReducers({
  users: userSlice.reducer,
  projects: projectSlice.reducer,
  todos: todoSlice.reducer,
  ui: uiSlice.reducer
});
```

### 3. Immer 的最佳实践

```javascript
const optimizedSlice = createSlice({
  name: 'optimized',
  initialState: { items: [] },
  reducers: {
    // 好的做法：直接修改 draft
    addItem: (state, action) => {
      state.items.push(action.payload);
    },

    // 避免：混合 return 和直接修改
    badExample: (state, action) => {
      state.items.push(action.payload); // 直接修改
      return state; // 同时返回 - 这会导致问题！
    },

    // 正确：要么直接修改，要么返回新状态
    goodExample1: (state, action) => {
      state.items.push(action.payload); // 只直接修改
    },

    goodExample2: (state, action) => {
      return { // 只返回新状态
        ...state,
        items: [...state.items, action.payload]
      };
    }
  }
});
```

## 调试技巧

### 1. 使用 Redux DevTools

```javascript
const store = configureStore({
  reducer: rootReducer,
  devTools: process.env.NODE_ENV !== 'production',
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: [FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER],
      },
    }),
});
```

### 2. 状态快照和时间旅行调试

```javascript
// 在开发环境中启用 Immer 的 patches 功能
import { enablePatches } from 'immer';

if (process.env.NODE_ENV === 'development') {
  enablePatches();
}
```

## 实际应用示例

### 完整的购物车管理

```javascript
const cartSlice = createSlice({
  name: 'cart',
  initialState: {
    items: [],
    total: 0,
    coupon: null,
    shipping: {
      address: null,
      method: 'standard',
      cost: 0
    }
  },
  reducers: {
    addToCart: (state, action) => {
      const { product, quantity = 1 } = action.payload;
      const existingItem = state.items.find(item => item.id === product.id);

      if (existingItem) {
        existingItem.quantity += quantity;
      } else {
        state.items.push({
          ...product,
          quantity,
          addedAt: new Date().toISOString()
        });
      }

      // 自动重新计算总价
      cartSlice.caseReducers.recalculateTotal(state);
    },

    updateQuantity: (state, action) => {
      const { id, quantity } = action.payload;
      const item = state.items.find(item => item.id === id);

      if (item) {
        if (quantity <= 0) {
          state.items = state.items.filter(item => item.id !== id);
        } else {
          item.quantity = quantity;
        }
        cartSlice.caseReducers.recalculateTotal(state);
      }
    },

    applyCoupon: (state, action) => {
      state.coupon = action.payload;
      cartSlice.caseReducers.recalculateTotal(state);
    },

    updateShipping: (state, action) => {
      Object.assign(state.shipping, action.payload);
      cartSlice.caseReducers.recalculateTotal(state);
    },

    recalculateTotal: (state) => {
      const subtotal = state.items.reduce(
        (sum, item) => sum + (item.price * item.quantity),
        0
      );

      let discount = 0;
      if (state.coupon) {
        discount = state.coupon.type === 'percentage'
          ? subtotal * (state.coupon.value / 100)
          : state.coupon.value;
      }

      state.total = subtotal - discount + state.shipping.cost;
    },

    clearCart: (state) => {
      state.items = [];
      state.total = 0;
      state.coupon = null;
    }
  }
});
```

## 总结

Redux 配合 Immer 的使用让状态管理变得更加直观和强大：

1. **简化语法**：可以直接修改状态而不用担心不可变性
2. **类型安全**：TypeScript 支持良好
3. **性能优化**：只有真正改变的部分会被更新
4. **调试友好**：支持时间旅行调试和状态快照
5. **易于维护**：代码更加清晰和易于理解

通过合理使用这些模式和技巧，你可以构建出高效、可维护的 React 应用状态管理系统。