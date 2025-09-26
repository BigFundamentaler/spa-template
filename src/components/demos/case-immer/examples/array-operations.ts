/**
 * Immer 数组操作示例
 */
import { produce } from 'immer';

interface Todo {
  id: number;
  text: string;
  completed: boolean;
  priority: 'low' | 'medium' | 'high';
  createdAt: Date;
}

interface TodoState {
  todos: Todo[];
  filter: 'all' | 'active' | 'completed';
  lastId: number;
}

const initialState: TodoState = {
  todos: [
    {
      id: 1,
      text: 'Learn React',
      completed: false,
      priority: 'high',
      createdAt: new Date('2024-01-01')
    },
    {
      id: 2,
      text: 'Learn Immer',
      completed: true,
      priority: 'medium',
      createdAt: new Date('2024-01-02')
    }
  ],
  filter: 'all',
  lastId: 2
};

// 1. 添加新项目
export const addTodo = (state: TodoState, text: string, priority: Todo['priority'] = 'medium'): TodoState => {
  return produce(state, draft => {
    const newId = draft.lastId + 1;
    draft.todos.push({
      id: newId,
      text,
      completed: false,
      priority,
      createdAt: new Date()
    });
    draft.lastId = newId;
  });
};

// 2. 删除项目
export const deleteTodo = (state: TodoState, id: number): TodoState => {
  return produce(state, draft => {
    const index = draft.todos.findIndex(todo => todo.id === id);
    if (index > -1) {
      draft.todos.splice(index, 1);
    }
  });
};

// 3. 更新项目状态
export const toggleTodo = (state: TodoState, id: number): TodoState => {
  return produce(state, draft => {
    const todo = draft.todos.find(t => t.id === id);
    if (todo) {
      todo.completed = !todo.completed;
    }
  });
};

// 4. 更新项目内容
export const updateTodo = (state: TodoState, id: number, updates: Partial<Pick<Todo, 'text' | 'priority'>>): TodoState => {
  return produce(state, draft => {
    const todo = draft.todos.find(t => t.id === id);
    if (todo) {
      if (updates.text !== undefined) todo.text = updates.text;
      if (updates.priority !== undefined) todo.priority = updates.priority;
    }
  });
};

// 5. 批量操作
export const completeAllTodos = (state: TodoState): TodoState => {
  return produce(state, draft => {
    draft.todos.forEach(todo => {
      todo.completed = true;
    });
  });
};

export const deleteCompletedTodos = (state: TodoState): TodoState => {
  return produce(state, draft => {
    draft.todos = draft.todos.filter(todo => !todo.completed);
  });
};

// 6. 排序操作
export const sortTodosByPriority = (state: TodoState): TodoState => {
  const priorityOrder = { high: 3, medium: 2, low: 1 };

  return produce(state, draft => {
    draft.todos.sort((a, b) => {
      if (a.completed !== b.completed) {
        return a.completed ? 1 : -1; // 未完成的排在前面
      }
      return priorityOrder[b.priority] - priorityOrder[a.priority];
    });
  });
};

// 7. 移动项目位置
export const moveTodo = (state: TodoState, fromIndex: number, toIndex: number): TodoState => {
  return produce(state, draft => {
    if (fromIndex >= 0 && fromIndex < draft.todos.length &&
        toIndex >= 0 && toIndex < draft.todos.length) {
      const [movedTodo] = draft.todos.splice(fromIndex, 1);
      draft.todos.splice(toIndex, 0, movedTodo);
    }
  });
};

// 8. 过滤器更新
export const setFilter = (state: TodoState, filter: TodoState['filter']): TodoState => {
  return produce(state, draft => {
    draft.filter = filter;
  });
};

// 9. 复杂的数组转换
export const duplicateTodo = (state: TodoState, id: number): TodoState => {
  return produce(state, draft => {
    const originalTodo = draft.todos.find(t => t.id === id);
    if (originalTodo) {
      const newId = draft.lastId + 1;
      const duplicatedTodo: Todo = {
        ...originalTodo,
        id: newId,
        text: `${originalTodo.text} (Copy)`,
        completed: false,
        createdAt: new Date()
      };
      draft.todos.push(duplicatedTodo);
      draft.lastId = newId;
    }
  });
};

// 10. 嵌套数组操作（假设 todo 有 tags 数组）
interface TodoWithTags extends Todo {
  tags: string[];
}

interface TodoStateWithTags extends Omit<TodoState, 'todos'> {
  todos: TodoWithTags[];
}

export const addTagToTodo = (state: TodoStateWithTags, todoId: number, tag: string): TodoStateWithTags => {
  return produce(state, draft => {
    const todo = draft.todos.find(t => t.id === todoId);
    if (todo && !todo.tags.includes(tag)) {
      todo.tags.push(tag);
    }
  });
};

export const removeTagFromTodo = (state: TodoStateWithTags, todoId: number, tag: string): TodoStateWithTags => {
  return produce(state, draft => {
    const todo = draft.todos.find(t => t.id === todoId);
    if (todo) {
      const tagIndex = todo.tags.indexOf(tag);
      if (tagIndex > -1) {
        todo.tags.splice(tagIndex, 1);
      }
    }
  });
};

// 使用示例
let state = initialState;

// 添加新 todo
state = addTodo(state, 'Build awesome app', 'high');

// 切换 todo 状态
state = toggleTodo(state, 1);

// 删除已完成的 todos
state = deleteCompletedTodos(state);

// 排序
state = sortTodosByPriority(state);

console.log('Final state:', state);

export { initialState };