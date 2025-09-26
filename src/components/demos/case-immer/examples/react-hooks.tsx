/**
 * Immer 与 React Hooks 结合使用示例
 */
import React, { useState, useReducer, useCallback } from 'react';
import { produce } from 'immer';

// 1. 使用 useState 与 Immer 管理复杂状态
interface FormData {
  personal: {
    firstName: string;
    lastName: string;
    email: string;
  };
  address: {
    street: string;
    city: string;
    country: string;
  };
  skills: string[];
  experience: Array<{
    id: number;
    company: string;
    position: string;
    duration: string;
  }>;
}

const useFormState = (initialData: FormData) => {
  const [formData, setFormData] = useState(initialData);

  // 更新个人信息
  const updatePersonal = useCallback((field: keyof FormData['personal'], value: string) => {
    setFormData(produce(draft => {
      draft.personal[field] = value;
    }));
  }, []);

  // 更新地址信息
  const updateAddress = useCallback((field: keyof FormData['address'], value: string) => {
    setFormData(produce(draft => {
      draft.address[field] = value;
    }));
  }, []);

  // 添加技能
  const addSkill = useCallback((skill: string) => {
    setFormData(produce(draft => {
      if (!draft.skills.includes(skill)) {
        draft.skills.push(skill);
      }
    }));
  }, []);

  // 删除技能
  const removeSkill = useCallback((skill: string) => {
    setFormData(produce(draft => {
      const index = draft.skills.indexOf(skill);
      if (index > -1) {
        draft.skills.splice(index, 1);
      }
    }));
  }, []);

  // 添加工作经验
  const addExperience = useCallback((experience: Omit<FormData['experience'][0], 'id'>) => {
    setFormData(produce(draft => {
      draft.experience.push({
        ...experience,
        id: Date.now()
      });
    }));
  }, []);

  // 更新工作经验
  const updateExperience = useCallback((id: number, updates: Partial<Omit<FormData['experience'][0], 'id'>>) => {
    setFormData(produce(draft => {
      const exp = draft.experience.find(e => e.id === id);
      if (exp) {
        Object.assign(exp, updates);
      }
    }));
  }, []);

  // 删除工作经验
  const removeExperience = useCallback((id: number) => {
    setFormData(produce(draft => {
      const index = draft.experience.findIndex(e => e.id === id);
      if (index > -1) {
        draft.experience.splice(index, 1);
      }
    }));
  }, []);

  return {
    formData,
    updatePersonal,
    updateAddress,
    addSkill,
    removeSkill,
    addExperience,
    updateExperience,
    removeExperience,
    setFormData
  };
};

// 2. 使用 useReducer 与 Immer 管理状态
interface AppState {
  user: {
    id: number;
    name: string;
    preferences: {
      theme: 'light' | 'dark';
      language: string;
    };
  } | null;
  notifications: Array<{
    id: number;
    message: string;
    type: 'info' | 'success' | 'warning' | 'error';
    read: boolean;
  }>;
  loading: boolean;
  error: string | null;
}

type AppAction =
  | { type: 'SET_USER'; payload: AppState['user'] }
  | { type: 'UPDATE_USER_PREFERENCES'; payload: Partial<AppState['user']['preferences']> }
  | { type: 'ADD_NOTIFICATION'; payload: Omit<AppState['notifications'][0], 'id' | 'read'> }
  | { type: 'MARK_NOTIFICATION_READ'; payload: { id: number } }
  | { type: 'REMOVE_NOTIFICATION'; payload: { id: number } }
  | { type: 'CLEAR_ALL_NOTIFICATIONS' }
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'SET_ERROR'; payload: string | null };

const appReducer = produce((draft: AppState, action: AppAction) => {
  switch (action.type) {
    case 'SET_USER':
      draft.user = action.payload;
      break;

    case 'UPDATE_USER_PREFERENCES':
      if (draft.user) {
        Object.assign(draft.user.preferences, action.payload);
      }
      break;

    case 'ADD_NOTIFICATION':
      draft.notifications.push({
        ...action.payload,
        id: Date.now(),
        read: false
      });
      break;

    case 'MARK_NOTIFICATION_READ':
      const notification = draft.notifications.find(n => n.id === action.payload.id);
      if (notification) {
        notification.read = true;
      }
      break;

    case 'REMOVE_NOTIFICATION':
      const index = draft.notifications.findIndex(n => n.id === action.payload.id);
      if (index > -1) {
        draft.notifications.splice(index, 1);
      }
      break;

    case 'CLEAR_ALL_NOTIFICATIONS':
      draft.notifications = [];
      break;

    case 'SET_LOADING':
      draft.loading = action.payload;
      break;

    case 'SET_ERROR':
      draft.error = action.payload;
      break;
  }
});

// 3. React 组件示例
const UserProfileForm: React.FC = () => {
  const initialFormData: FormData = {
    personal: { firstName: '', lastName: '', email: '' },
    address: { street: '', city: '', country: '' },
    skills: [],
    experience: []
  };

  const {
    formData,
    updatePersonal,
    updateAddress,
    addSkill,
    removeSkill,
    addExperience,
    updateExperience,
    removeExperience
  } = useFormState(initialFormData);

  const [newSkill, setNewSkill] = useState('');

  const handleAddSkill = () => {
    if (newSkill.trim()) {
      addSkill(newSkill.trim());
      setNewSkill('');
    }
  };

  const handleAddExperience = () => {
    addExperience({
      company: 'New Company',
      position: 'New Position',
      duration: '2024 - Present'
    });
  };

  return (
    <div>
      <h2>个人信息</h2>
      <input
        placeholder="First Name"
        value={formData.personal.firstName}
        onChange={(e) => updatePersonal('firstName', e.target.value)}
      />
      <input
        placeholder="Last Name"
        value={formData.personal.lastName}
        onChange={(e) => updatePersonal('lastName', e.target.value)}
      />
      <input
        placeholder="Email"
        value={formData.personal.email}
        onChange={(e) => updatePersonal('email', e.target.value)}
      />

      <h2>地址信息</h2>
      <input
        placeholder="Street"
        value={formData.address.street}
        onChange={(e) => updateAddress('street', e.target.value)}
      />
      <input
        placeholder="City"
        value={formData.address.city}
        onChange={(e) => updateAddress('city', e.target.value)}
      />
      <input
        placeholder="Country"
        value={formData.address.country}
        onChange={(e) => updateAddress('country', e.target.value)}
      />

      <h2>技能</h2>
      <div>
        <input
          placeholder="Add skill"
          value={newSkill}
          onChange={(e) => setNewSkill(e.target.value)}
        />
        <button onClick={handleAddSkill}>Add</button>
      </div>
      <div>
        {formData.skills.map(skill => (
          <span key={skill}>
            {skill}
            <button onClick={() => removeSkill(skill)}>×</button>
          </span>
        ))}
      </div>

      <h2>工作经验</h2>
      <button onClick={handleAddExperience}>Add Experience</button>
      {formData.experience.map(exp => (
        <div key={exp.id}>
          <input
            value={exp.company}
            onChange={(e) => updateExperience(exp.id, { company: e.target.value })}
          />
          <input
            value={exp.position}
            onChange={(e) => updateExperience(exp.id, { position: e.target.value })}
          />
          <input
            value={exp.duration}
            onChange={(e) => updateExperience(exp.id, { duration: e.target.value })}
          />
          <button onClick={() => removeExperience(exp.id)}>Remove</button>
        </div>
      ))}
    </div>
  );
};

// 4. 使用 useReducer 的应用组件
const App: React.FC = () => {
  const initialState: AppState = {
    user: null,
    notifications: [],
    loading: false,
    error: null
  };

  const [state, dispatch] = useReducer(appReducer, initialState);

  const loginUser = useCallback(() => {
    dispatch({ type: 'SET_LOADING', payload: true });

    // 模拟 API 调用
    setTimeout(() => {
      dispatch({
        type: 'SET_USER',
        payload: {
          id: 1,
          name: 'John Doe',
          preferences: { theme: 'light', language: 'en' }
        }
      });
      dispatch({ type: 'SET_LOADING', payload: false });
      dispatch({
        type: 'ADD_NOTIFICATION',
        payload: { message: 'Successfully logged in!', type: 'success' }
      });
    }, 1000);
  }, []);

  const updateTheme = useCallback((theme: 'light' | 'dark') => {
    dispatch({
      type: 'UPDATE_USER_PREFERENCES',
      payload: { theme }
    });
  }, []);

  return (
    <div>
      {state.loading && <div>Loading...</div>}
      {state.error && <div>Error: {state.error}</div>}

      {!state.user ? (
        <button onClick={loginUser}>Login</button>
      ) : (
        <div>
          <h1>Welcome, {state.user.name}!</h1>
          <button onClick={() => updateTheme(state.user!.preferences.theme === 'light' ? 'dark' : 'light')}>
            Switch to {state.user.preferences.theme === 'light' ? 'dark' : 'light'} theme
          </button>
        </div>
      )}

      <div>
        <h2>Notifications ({state.notifications.filter(n => !n.read).length} unread)</h2>
        {state.notifications.map(notification => (
          <div key={notification.id} style={{ opacity: notification.read ? 0.5 : 1 }}>
            {notification.message}
            {!notification.read && (
              <button onClick={() => dispatch({ type: 'MARK_NOTIFICATION_READ', payload: { id: notification.id } })}>
                Mark as read
              </button>
            )}
            <button onClick={() => dispatch({ type: 'REMOVE_NOTIFICATION', payload: { id: notification.id } })}>
              Remove
            </button>
          </div>
        ))}
        <button onClick={() => dispatch({ type: 'CLEAR_ALL_NOTIFICATIONS' })}>
          Clear All
        </button>
      </div>

      <UserProfileForm />
    </div>
  );
};

export { UserProfileForm, App, useFormState, appReducer };
export type { FormData, AppState, AppAction };