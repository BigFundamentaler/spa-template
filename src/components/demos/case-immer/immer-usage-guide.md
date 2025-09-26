# Immer 使用指南

Immer 是一个用于创建不可变数据结构的库，让你可以用可变的方式编写代码，但实际上产生不可变的结果。

## 安装

```bash
pnpm add immer
```

## 核心概念

- **Draft**: Immer 创建的可变草稿对象
- **Producer**: 接收当前状态并返回新状态的函数
- **Immutable**: 不可变数据，Immer 的输出始终是不可变的

## 基础用法

### 1. 简单的对象更新

```typescript
import { produce } from 'immer';

// 原始状态
const baseState = {
  name: 'John',
  age: 25,
  address: {
    city: 'New York',
    country: 'USA'
  }
};

// 使用 Immer 更新
const nextState = produce(baseState, draft => {
  draft.age = 26;
  draft.address.city = 'Boston';
});

console.log(baseState.age); // 25 (原对象未改变)
console.log(nextState.age); // 26 (新对象)
```

### 2. 数组操作

```typescript
import { produce } from 'immer';

const todos = [
  { id: 1, text: 'Learn React', completed: false },
  { id: 2, text: 'Learn Immer', completed: false }
];

// 添加新项
const withNewTodo = produce(todos, draft => {
  draft.push({ id: 3, text: 'Build App', completed: false });
});

// 更新现有项
const withUpdatedTodo = produce(todos, draft => {
  const todo = draft.find(t => t.id === 1);
  if (todo) {
    todo.completed = true;
  }
});

// 删除项
const withDeletedTodo = produce(todos, draft => {
  const index = draft.findIndex(t => t.id === 2);
  if (index > -1) {
    draft.splice(index, 1);
  }
});
```

## React 中的常用场景

### 1. useState 与 Immer

```typescript
import React, { useState } from 'react';
import produce from 'immer';

interface User {
  id: number;
  name: string;
  profile: {
    bio: string;
    avatar: string;
  };
}

function UserProfile() {
  const [user, setUser] = useState<User>({
    id: 1,
    name: 'John Doe',
    profile: {
      bio: 'Software Developer',
      avatar: 'avatar.jpg'
    }
  });

  const updateProfile = (bio: string) => {
    setUser(produce(draft => {
      draft.profile.bio = bio;
    }));
  };

  const updateName = (name: string) => {
    setUser(produce(draft => {
      draft.name = name;
    }));
  };

  return (
    <div>
      <input
        value={user.name}
        onChange={(e) => updateName(e.target.value)}
      />
      <textarea
        value={user.profile.bio}
        onChange={(e) => updateProfile(e.target.value)}
      />
    </div>
  );
}
```

### 2. 复杂表单状态管理

```typescript
import React, { useState } from 'react';
import produce from 'immer';

interface FormData {
  personalInfo: {
    firstName: string;
    lastName: string;
    email: string;
  };
  preferences: {
    notifications: boolean;
    theme: 'light' | 'dark';
  };
  skills: string[];
}

function ComplexForm() {
  const [formData, setFormData] = useState<FormData>({
    personalInfo: {
      firstName: '',
      lastName: '',
      email: ''
    },
    preferences: {
      notifications: true,
      theme: 'light'
    },
    skills: []
  });

  // 更新个人信息
  const updatePersonalInfo = (field: keyof FormData['personalInfo'], value: string) => {
    setFormData(produce(draft => {
      draft.personalInfo[field] = value;
    }));
  };

  // 更新偏好设置
  const updatePreferences = (field: keyof FormData['preferences'], value: any) => {
    setFormData(produce(draft => {
      draft.preferences[field] = value;
    }));
  };

  // 添加技能
  const addSkill = (skill: string) => {
    setFormData(produce(draft => {
      if (!draft.skills.includes(skill)) {
        draft.skills.push(skill);
      }
    }));
  };

  // 移除技能
  const removeSkill = (skillToRemove: string) => {
    setFormData(produce(draft => {
      const index = draft.skills.findIndex(skill => skill === skillToRemove);
      if (index > -1) {
        draft.skills.splice(index, 1);
      }
    }));
  };

  return (
    <form>
      <input
        placeholder="First Name"
        value={formData.personalInfo.firstName}
        onChange={(e) => updatePersonalInfo('firstName', e.target.value)}
      />

      <label>
        <input
          type="checkbox"
          checked={formData.preferences.notifications}
          onChange={(e) => updatePreferences('notifications', e.target.checked)}
        />
        Enable Notifications
      </label>

      <div>
        {formData.skills.map(skill => (
          <span key={skill}>
            {skill}
            <button onClick={() => removeSkill(skill)}>×</button>
          </span>
        ))}
      </div>
    </form>
  );
}
```

## 高级用法

### 1. 使用 produce 创建 reducer

```typescript
import { produce } from 'immer';

interface TodoState {
  todos: Array<{
    id: number;
    text: string;
    completed: boolean;
  }>;
  filter: 'all' | 'active' | 'completed';
}

type TodoAction =
  | { type: 'ADD_TODO'; payload: { text: string } }
  | { type: 'TOGGLE_TODO'; payload: { id: number } }
  | { type: 'DELETE_TODO'; payload: { id: number } }
  | { type: 'SET_FILTER'; payload: { filter: TodoState['filter'] } };

const todoReducer = produce((draft: TodoState, action: TodoAction) => {
  switch (action.type) {
    case 'ADD_TODO':
      draft.todos.push({
        id: Date.now(),
        text: action.payload.text,
        completed: false
      });
      break;

    case 'TOGGLE_TODO':
      const todo = draft.todos.find(t => t.id === action.payload.id);
      if (todo) {
        todo.completed = !todo.completed;
      }
      break;

    case 'DELETE_TODO':
      const index = draft.todos.findIndex(t => t.id === action.payload.id);
      if (index > -1) {
        draft.todos.splice(index, 1);
      }
      break;

    case 'SET_FILTER':
      draft.filter = action.payload.filter;
      break;
  }
});
```

### 2. 条件更新

```typescript
import { produce } from 'immer';

const updateUserIfActive = (user: User, updates: Partial<User>) => {
  return produce(user, draft => {
    if (draft.isActive) {
      Object.assign(draft, updates);
    }
  });
};

// 使用 nothing 返回原值
import { produce, nothing } from 'immer';

const conditionalUpdate = produce((draft: User) => {
  if (!shouldUpdate(draft)) {
    return nothing; // 返回原始状态，不做任何更改
  }
  draft.lastUpdated = new Date();
});
```

### 3. 异步操作与 Immer

```typescript
import { produce } from 'immer';

interface ApiState {
  data: any[];
  loading: boolean;
  error: string | null;
}

const fetchData = async (setState: React.Dispatch<React.SetStateAction<ApiState>>) => {
  // 设置加载状态
  setState(produce(draft => {
    draft.loading = true;
    draft.error = null;
  }));

  try {
    const response = await fetch('/api/data');
    const data = await response.json();

    // 设置数据
    setState(produce(draft => {
      draft.data = data;
      draft.loading = false;
    }));
  } catch (error) {
    // 设置错误状态
    setState(produce(draft => {
      draft.error = error.message;
      draft.loading = false;
    }));
  }
};
```

## 性能优化技巧

### 1. 使用 current() 访问当前值

```typescript
import { produce, current } from 'immer';

const state = { users: [{ id: 1, name: 'John' }] };

const newState = produce(state, draft => {
  // 错误：直接使用 draft 进行比较
  // console.log(draft.users === state.users); // 这不会按预期工作

  // 正确：使用 current() 获取当前快照
  console.log(current(draft.users));

  draft.users[0].name = 'Jane';
});
```

### 2. 使用 freeze() 冻结状态

```typescript
import { produce, freeze } from 'immer';

// 自动冻结（默认开启）
const result = produce(baseState, draft => {
  draft.value = 'new value';
});

// 手动冻结特定对象
freeze(myObject, true); // 深度冻结
```

### 3. 批量更新优化

```typescript
// 避免多次调用 produce
// 错误方式
let state = initialState;
state = produce(state, draft => { draft.a = 1; });
state = produce(state, draft => { draft.b = 2; });
state = produce(state, draft => { draft.c = 3; });

// 正确方式：批量更新
state = produce(initialState, draft => {
  draft.a = 1;
  draft.b = 2;
  draft.c = 3;
});
```

## 常见陷阱与解决方案

### 1. 不要在 draft 外部存储引用

```typescript
// 错误
const badUpdate = produce(state, draft => {
  const user = draft.users[0]; // 存储了 draft 的引用
  setTimeout(() => {
    user.name = 'Updated'; // 这不会工作
  }, 1000);
});

// 正确
const goodUpdate = produce(state, draft => {
  const userId = draft.users[0].id; // 只存储值
  setTimeout(() => {
    // 创建新的更新
    setState(produce(currentState => {
      const user = currentState.users.find(u => u.id === userId);
      if (user) user.name = 'Updated';
    }));
  }, 1000);
});
```

### 2. 异步操作中的状态更新

```typescript
// 错误：异步中直接修改 draft
const wrongAsyncUpdate = produce(state, async draft => {
  const data = await fetchData();
  draft.data = data; // 这不会工作
});

// 正确：分离异步操作
const correctAsyncUpdate = async (state: State) => {
  const data = await fetchData();
  return produce(state, draft => {
    draft.data = data;
  });
};
```

## 与其他库集成

### 1. 与 Zustand 结合

```typescript
import { create } from 'zustand';
import produce from 'immer';

interface TodoStore {
  todos: Todo[];
  addTodo: (text: string) => void;
  toggleTodo: (id: number) => void;
}

const useTodoStore = create<TodoStore>((set) => ({
  todos: [],

  addTodo: (text) => set(
    produce((state) => {
      state.todos.push({
        id: Date.now(),
        text,
        completed: false
      });
    })
  ),

  toggleTodo: (id) => set(
    produce((state) => {
      const todo = state.todos.find(t => t.id === id);
      if (todo) todo.completed = !todo.completed;
    })
  ),
}));
```

### 2. 与 Redux Toolkit 结合

```typescript
import { createSlice } from '@reduxjs/toolkit';
// Redux Toolkit 默认集成了 Immer

const counterSlice = createSlice({
  name: 'counter',
  initialState: { value: 0 },
  reducers: {
    increment: (state) => {
      // 直接修改 state，Redux Toolkit 会使用 Immer
      state.value += 1;
    },
    incrementByAmount: (state, action) => {
      state.value += action.payload;
    },
  },
});
```

## 最佳实践

1. **保持 Producer 函数纯净**：不要在其中执行副作用
2. **避免深度嵌套**：考虑重构数据结构
3. **使用 TypeScript**：获得更好的类型安全
4. **适度使用**：对于简单的状态更新，原生方法可能更高效
5. **测试覆盖**：确保状态更新逻辑正确

通过这些模式和技巧，你可以在项目中有效地使用 Immer 来管理复杂的状态更新，保持代码的简洁性和不可变性。