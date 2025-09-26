/**
 * Immer 基础使用示例
 */
import { produce } from 'immer';

// 基础对象更新示例
interface User {
  id: number;
  name: string;
  email: string;
  profile: {
    bio: string;
    avatar?: string;
    preferences: {
      theme: 'light' | 'dark';
      notifications: boolean;
    };
  };
}

const initialUser: User = {
  id: 1,
  name: 'John Doe',
  email: 'john@example.com',
  profile: {
    bio: 'Software Developer',
    preferences: {
      theme: 'light',
      notifications: true
    }
  }
};

// 1. 简单属性更新
export const updateUserName = (user: User, newName: string): User => {
  return produce(user, draft => {
    draft.name = newName;
  });
};

// 2. 深层嵌套对象更新
export const updateUserTheme = (user: User, theme: 'light' | 'dark'): User => {
  return produce(user, draft => {
    draft.profile.preferences.theme = theme;
  });
};

// 3. 条件更新
export const updateUserEmailIfValid = (user: User, newEmail: string): User => {
  return produce(user, draft => {
    if (newEmail.includes('@')) {
      draft.email = newEmail;
    }
  });
};

// 4. 多个属性同时更新
export const updateUserProfile = (
  user: User,
  updates: { bio?: string; avatar?: string; theme?: 'light' | 'dark' }
): User => {
  return produce(user, draft => {
    if (updates.bio) draft.profile.bio = updates.bio;
    if (updates.avatar) draft.profile.avatar = updates.avatar;
    if (updates.theme) draft.profile.preferences.theme = updates.theme;
  });
};

// 使用示例
const user = initialUser;

// 更新用户名
const userWithNewName = updateUserName(user, 'Jane Doe');
console.log('Original user:', user.name); // 'John Doe'
console.log('Updated user:', userWithNewName.name); // 'Jane Doe'

// 更新主题
const userWithDarkTheme = updateUserTheme(user, 'dark');
console.log('Original theme:', user.profile.preferences.theme); // 'light'
console.log('Updated theme:', userWithDarkTheme.profile.preferences.theme); // 'dark'

// 批量更新
const userWithUpdatedProfile = updateUserProfile(user, {
  bio: 'Senior Software Developer',
  avatar: 'new-avatar.jpg',
  theme: 'dark'
});

export { initialUser };