/**
 * Immer 高级使用模式示例
 */
import { produce, current, nothing, isDraft } from 'immer';

// 1. 使用 current() 获取当前值
interface GameState {
  players: Array<{ id: number; name: string; score: number }>;
  currentPlayer: number;
  gameStatus: 'waiting' | 'playing' | 'finished';
}

const initialGameState: GameState = {
  players: [
    { id: 1, name: 'Alice', score: 0 },
    { id: 2, name: 'Bob', score: 0 }
  ],
  currentPlayer: 1,
  gameStatus: 'waiting'
};

export const updatePlayerScore = (state: GameState, playerId: number, points: number): GameState => {
  return produce(state, (draft: GameState) => {
    const player = draft.players.find((p: { id: number; name: string; score: number }) => p.id === playerId);
    if (player) {
      const oldScore = player.score;
      player.score += points;

      // 使用 current() 获取当前完整状态快照进行复杂逻辑判断
      const currentState = current(draft);
      const totalScore = currentState.players.reduce((sum: number, p: { id: number; name: string; score: number }) => sum + p.score, 0);

      console.log(`Player ${player.name} scored ${points} points. Total game score: ${totalScore}`);

      // 检查游戏是否结束
      if (player.score >= 100) {
        draft.gameStatus = 'finished';
        console.log(`Game finished! Winner: ${player.name}`);
      }
    }
  });
};

// 2. 使用 nothing 返回原始状态
export const conditionalUpdate = <T>(state: T, condition: boolean, updater: (draft: T) => void): T => {
  return produce(state, (draft: T) => {
    if (!condition) {
      return nothing; // 不做任何更新，返回原始状态
    }
    updater(draft);
  });
};

// 使用示例
const updateScoreIfGameActive = (state: GameState, playerId: number, points: number): GameState => {
  return conditionalUpdate(
    state,
    state.gameStatus === 'playing',
    draft => {
      const player = draft.players.find(p => p.id === playerId);
      if (player) {
        player.score += points;
      }
    }
  );
};

// 3. 复杂的状态重置模式
interface AppSettings {
  theme: 'light' | 'dark';
  language: string;
  notifications: {
    email: boolean;
    push: boolean;
    sms: boolean;
  };
  privacy: {
    profileVisible: boolean;
    activityTracking: boolean;
  };
}

const defaultSettings: AppSettings = {
  theme: 'light',
  language: 'en',
  notifications: {
    email: true,
    push: true,
    sms: false
  },
  privacy: {
    profileVisible: true,
    activityTracking: false
  }
};

export const resetToDefaults = (currentSettings: AppSettings, sections: (keyof AppSettings)[] = []): AppSettings => {
  return produce(currentSettings, (draft: AppSettings) => {
    if (sections.length === 0) {
      // 重置所有设置
      return defaultSettings;
    }

    // 只重置指定的部分
    sections.forEach(section => {
      if (section in defaultSettings) {
        (draft as any)[section] = (defaultSettings as any)[section];
      }
    });
  });
};

// 4. 深度合并模式
export const deepMerge = <T>(target: T, source: Partial<T>): T => {
  return produce(target, (draft: T) => {
    const merge = (dst: any, src: any) => {
      Object.keys(src).forEach(key => {
        if (src[key] && typeof src[key] === 'object' && !Array.isArray(src[key])) {
          if (!dst[key] || typeof dst[key] !== 'object') {
            dst[key] = {};
          }
          merge(dst[key], src[key]);
        } else {
          dst[key] = src[key];
        }
      });
    };

    merge(draft, source);
  });
};

// 5. 批量操作模式
interface User {
  id: number;
  name: string;
  active: boolean;
  role: 'admin' | 'user' | 'guest';
}

interface UserManagementState {
  users: User[];
  selectedUsers: number[];
  bulkOperations: {
    inProgress: boolean;
    operation: string | null;
  };
}

export const bulkUpdateUsers = (
  state: UserManagementState,
  updates: Partial<Pick<User, 'active' | 'role'>>,
  userIds?: number[]
): UserManagementState => {
  return produce(state, (draft: UserManagementState) => {
    const targetIds = userIds || draft.selectedUsers;

    draft.bulkOperations.inProgress = true;
    draft.bulkOperations.operation = `Updating ${targetIds.length} users`;

    targetIds.forEach((userId: number) => {
      const user = draft.users.find((u: User) => u.id === userId);
      if (user) {
        Object.assign(user, updates);
      }
    });

    // 清除选择状态
    draft.selectedUsers = [];
    draft.bulkOperations.inProgress = false;
    draft.bulkOperations.operation = null;
  });
};

// 6. 状态历史记录模式
class StateHistory<T> {
  private history: T[] = [];
  private currentIndex = -1;
  private maxHistory = 50;

  constructor(initialState: T, maxHistory = 50) {
    this.history = [initialState];
    this.currentIndex = 0;
    this.maxHistory = maxHistory;
  }

  update(updater: (draft: T) => void): T {
    const currentState = this.getCurrentState();
    const newState = produce(currentState, (draft: T) => updater(draft));

    // 如果在历史记录中间进行修改，删除后续的历史
    if (this.currentIndex < this.history.length - 1) {
      this.history = this.history.slice(0, this.currentIndex + 1);
    }

    // 添加新状态
    this.history.push(newState);
    this.currentIndex++;

    // 限制历史记录长度
    if (this.history.length > this.maxHistory) {
      this.history.shift();
      this.currentIndex--;
    }

    return newState;
  }

  undo(): T | null {
    if (this.canUndo()) {
      this.currentIndex--;
      return this.getCurrentState();
    }
    return null;
  }

  redo(): T | null {
    if (this.canRedo()) {
      this.currentIndex++;
      return this.getCurrentState();
    }
    return null;
  }

  canUndo(): boolean {
    return this.currentIndex > 0;
  }

  canRedo(): boolean {
    return this.currentIndex < this.history.length - 1;
  }

  getCurrentState(): T {
    return this.history[this.currentIndex];
  }

  getHistoryLength(): number {
    return this.history.length;
  }
}

// 7. 异步状态更新模式
interface AsyncState<T> {
  data: T | null;
  loading: boolean;
  error: string | null;
  lastUpdated: Date | null;
}

const createAsyncActionsInternal = <T>() => {
  const setLoading = (state: AsyncState<T>): AsyncState<T> => {
    return produce(state, (draft: AsyncState<T>) => {
      draft.loading = true;
      draft.error = null;
    });
  };

  const setSuccess = (state: AsyncState<T>, data: T): AsyncState<T> => {
    return produce(state, (draft: AsyncState<T>) => {
      draft.data = data;
      draft.loading = false;
      draft.error = null;
      draft.lastUpdated = new Date();
    });
  };

  const setError = (state: AsyncState<T>, error: string): AsyncState<T> => {
    return produce(state, (draft: AsyncState<T>) => {
      draft.loading = false;
      draft.error = error;
    });
  };

  const reset = (state: AsyncState<T>): AsyncState<T> => {
    return {
      data: null,
      loading: false,
      error: null,
      lastUpdated: null
    };
  };

  return { setLoading, setSuccess, setError, reset };
};

// 8. 性能优化模式 - 使用 isDraft 检查
export const optimizedUpdate = <T>(state: T, updater: (draft: T) => void): T => {
  return produce(state, (draft: T) => {
    // 只有在必要时才执行更新逻辑
    if (isDraft(draft)) {
      updater(draft);
    }
  });
};

// 9. 插件系统模式
interface PluginState {
  plugins: Array<{
    id: string;
    name: string;
    enabled: boolean;
    config: Record<string, any>;
  }>;
  activePlugins: string[];
}

const createPluginManagerInternal = () => {
  const addPlugin = (state: PluginState, plugin: PluginState['plugins'][0]): PluginState => {
    return produce(state, (draft: PluginState) => {
      const existingIndex = draft.plugins.findIndex((p: { id: string; name: string; enabled: boolean; config: Record<string, any> }) => p.id === plugin.id);
      if (existingIndex > -1) {
        draft.plugins[existingIndex] = plugin;
      } else {
        draft.plugins.push(plugin);
      }

      if (plugin.enabled && !draft.activePlugins.includes(plugin.id)) {
        draft.activePlugins.push(plugin.id);
      }
    });
  };

  const togglePlugin = (state: PluginState, pluginId: string): PluginState => {
    return produce(state, (draft: PluginState) => {
      const plugin = draft.plugins.find((p: { id: string; name: string; enabled: boolean; config: Record<string, any> }) => p.id === pluginId);
      if (plugin) {
        plugin.enabled = !plugin.enabled;

        if (plugin.enabled) {
          if (!draft.activePlugins.includes(pluginId)) {
            draft.activePlugins.push(pluginId);
          }
        } else {
          const index = draft.activePlugins.indexOf(pluginId);
          if (index > -1) {
            draft.activePlugins.splice(index, 1);
          }
        }
      }
    });
  };

  const updatePluginConfig = (state: PluginState, pluginId: string, config: Record<string, any>): PluginState => {
    return produce(state, (draft: PluginState) => {
      const plugin = draft.plugins.find((p: { id: string; name: string; enabled: boolean; config: Record<string, any> }) => p.id === pluginId);
      if (plugin) {
        plugin.config = { ...plugin.config, ...config };
      }
    });
  };

  return { addPlugin, togglePlugin, updatePluginConfig };
};

// 使用示例
export const examples = () => {
  // 状态历史记录示例
  const history = new StateHistory(initialGameState);

  // 更新状态
  const newState1 = history.update(draft => {
    draft.gameStatus = 'playing';
  });

  const newState2 = history.update(draft => {
    const player = draft.players.find(p => p.id === 1);
    if (player) player.score = 50;
  });

  // 撤销操作
  const undoState = history.undo();
  console.log('Can undo:', history.canUndo());
  console.log('Can redo:', history.canRedo());

  // 异步状态管理示例
  const asyncActions = createAsyncActions<User[]>();
  let userState: AsyncState<User[]> = {
    data: null,
    loading: false,
    error: null,
    lastUpdated: null
  };

  userState = asyncActions.setLoading(userState);
  // 模拟 API 成功
  userState = asyncActions.setSuccess(userState, [
    { id: 1, name: 'Alice', active: true, role: 'admin' as const }
  ]);

  console.log('Final state:', userState);
};

export { StateHistory };
export const createAsyncActions = createAsyncActionsInternal;
export const createPluginManager = createPluginManagerInternal;
export type { GameState, AppSettings, AsyncState, PluginState };