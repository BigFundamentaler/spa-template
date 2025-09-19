import React, {
  useState,
  useContext,
  createContext,
  ComponentType,
  ReactNode,
} from "react";

// ================================
// 1. 类型定义 - TypeScript核心
// ================================

/**
 * 用户权限枚举
 */
type Permission = "read" | "write" | "delete" | "manage";

/**
 * 用户角色枚举
 */
type UserRole = "admin" | "user" | "guest";

/**
 * 用户接口定义
 */
interface User {
  id: number;
  username: string;
  role: UserRole;
  permissions: Permission[];
}

/**
 * 登录结果接口
 */
interface LoginResult {
  success: boolean;
  error?: string;
}

/**
 * 认证上下文类型定义
 */
interface AuthContextType {
  currentUser: User | null;
  isLoading: boolean;
  login: (username: string, password: string) => Promise<LoginResult>;
  logout: () => void;
  isAuthenticated: () => boolean;
  hasPermission: (permission: Permission) => boolean;
  hasRole: (role: UserRole) => boolean;
}

/**
 * AuthProvider组件的Props类型
 */
interface AuthProviderProps {
  children: ReactNode;
}

/**
 * HOC增强组件的通用Props类型
 * 使用泛型T来保持原组件的props类型
 */
type WithAuthProps<T = {}> = T;

// ================================
// 2. 认证上下文 - TypeScript版本
// ================================

/**
 * 创建认证上下文，初始值为undefined
 * 这样可以确保在Provider外使用时会抛出错误
 */
const AuthContext = createContext<AuthContextType | undefined>(undefined);

/**
 * 模拟用户数据 - 添加类型约束
 */
const users: Record<string, User> = {
  admin: {
    id: 1,
    username: "admin",
    role: "admin",
    permissions: ["read", "write", "delete", "manage"],
  },
  user: {
    id: 2,
    username: "user",
    role: "user",
    permissions: ["read", "write"],
  },
  guest: {
    id: 3,
    username: "guest",
    role: "guest",
    permissions: ["read"],
  },
};

/**
 * 认证提供者组件 - TypeScript版本
 */
const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  /**
   * 登录方法 - 明确的参数和返回值类型
   */
  const login = async (
    username: string,
    password: string
  ): Promise<LoginResult> => {
    setIsLoading(true);

    // 模拟API调用
    await new Promise((resolve) => setTimeout(resolve, 1000));

    if (users[username] && password === "123") {
      setCurrentUser(users[username]);
      setIsLoading(false);
      return { success: true };
    }

    setIsLoading(false);
    return { success: false, error: "用户名或密码错误" };
  };

  /**
   * 登出方法
   */
  const logout = (): void => {
    setCurrentUser(null);
  };

  /**
   * 检查是否已登录
   */
  const isAuthenticated = (): boolean => {
    return currentUser !== null;
  };

  /**
   * 检查权限 - 类型安全的权限检查
   */
  const hasPermission = (permission: Permission): boolean => {
    return currentUser?.permissions?.includes(permission) ?? false;
  };

  /**
   * 检查角色 - 类型安全的角色检查
   */
  const hasRole = (role: UserRole): boolean => {
    return currentUser?.role === role;
  };

  // 上下文值必须符合AuthContextType接口
  const value: AuthContextType = {
    currentUser,
    isLoading,
    login,
    logout,
    isAuthenticated,
    hasPermission,
    hasRole,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

/**
 * 自定义Hook - 类型安全的上下文访问
 */
const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};

// ================================
// 3. HOC实现 - TypeScript版本
// ================================

/**
 * 基础认证HOC - 泛型版本
 *
 * 泛型说明：
 * - T extends object: 确保传入的props是对象类型
 * - ComponentType<T>: React组件类型，可以是函数组件或类组件
 * - React.FC<WithAuthProps<T>>: 返回的组件类型
 *
 * @param WrappedComponent 需要保护的原始组件
 * @returns 增强后的组件，保持原有props类型
 */
const withAuth = <T extends object>(
  WrappedComponent: ComponentType<T>
): React.FC<WithAuthProps<T>> => {
  const AuthenticatedComponent: React.FC<WithAuthProps<T>> = (props) => {
    const { isAuthenticated, isLoading } = useAuth();

    if (isLoading) {
      return <div style={{ padding: "20px" }}>验证中...</div>;
    }

    if (!isAuthenticated()) {
      return (
        <div
          style={{
            padding: "20px",
            border: "1px solid orange",
            backgroundColor: "#fff3cd",
          }}
        >
          ⚠️ 需要登录才能访问此页面
        </div>
      );
    }

    // 类型安全的props传递
    return <WrappedComponent {...(props as T)} />;
  };

  // 设置显示名称，保留原组件信息
  AuthenticatedComponent.displayName = `withAuth(${
    WrappedComponent.displayName || WrappedComponent.name
  })`;

  return AuthenticatedComponent;
};

/**
 * 权限检查HOC - 带参数的泛型HOC
 *
 * 柯里化函数的TypeScript实现：
 * 1. 第一层：接收权限参数，返回HOC函数
 * 2. 第二层：接收组件参数，返回增强组件
 *
 * @param requiredPermission 所需权限
 * @returns HOC函数
 */
const withPermission =
  (requiredPermission: Permission) =>
  <T extends object>(
    WrappedComponent: ComponentType<T>
  ): React.FC<WithAuthProps<T>> => {
    const PermissionComponent: React.FC<WithAuthProps<T>> = (props) => {
      const { hasPermission, isAuthenticated, currentUser } = useAuth();

      if (!isAuthenticated()) {
        return <div style={{ padding: "20px", color: "red" }}>❌ 请先登录</div>;
      }

      if (!hasPermission(requiredPermission)) {
        return (
          <div
            style={{
              padding: "20px",
              border: "1px solid red",
              backgroundColor: "#f8d7da",
            }}
          >
            ❌ 权限不足：需要 "{requiredPermission}" 权限
            <br />
            当前用户：{currentUser?.username} ({currentUser?.role})
            <br />
            拥有权限：{currentUser?.permissions?.join(", ")}
          </div>
        );
      }

      return <WrappedComponent {...(props as T)} />;
    };

    PermissionComponent.displayName = `withPermission(${requiredPermission})(${
      WrappedComponent.displayName || WrappedComponent.name
    })`;
    return PermissionComponent;
  };

/**
 * 角色检查HOC - 支持单个或多个角色
 *
 * @param allowedRoles 允许的角色（单个或数组）
 * @returns HOC函数
 */
const withRole =
  (allowedRoles: UserRole | UserRole[]) =>
  <T extends object>(
    WrappedComponent: ComponentType<T>
  ): React.FC<WithAuthProps<T>> => {
    // 统一处理为数组格式
    const roles: UserRole[] = Array.isArray(allowedRoles)
      ? allowedRoles
      : [allowedRoles];

    const RoleComponent: React.FC<WithAuthProps<T>> = (props) => {
      const { currentUser, isAuthenticated } = useAuth();

      if (!isAuthenticated()) {
        return <div style={{ padding: "20px", color: "red" }}>❌ 请先登录</div>;
      }

      if (!currentUser || !roles.includes(currentUser.role)) {
        return (
          <div
            style={{
              padding: "20px",
              border: "1px solid orange",
              backgroundColor: "#fff3cd",
            }}
          >
            ⚠️ 角色权限不足
            <br />
            需要角色：{roles.join(" 或 ")}
            <br />
            当前角色：{currentUser?.role}
          </div>
        );
      }

      return <WrappedComponent {...(props as T)} />;
    };

    RoleComponent.displayName = `withRole(${roles.join(",")})(${
      WrappedComponent.displayName || WrappedComponent.name
    })`;
    return RoleComponent;
  };

/**
 * HOC组合函数 - 类型安全的compose
 *
 * 使用复杂的TypeScript类型来确保HOC组合的类型安全
 *
 * @param hocs HOC函数列表
 * @returns 组合后的HOC函数
 */
const compose =
  <T extends object>(
    ...hocs: Array<(component: ComponentType<T>) => ComponentType<T>>
  ) =>
  (WrappedComponent: ComponentType<T>): ComponentType<T> => {
    return hocs.reduceRight((acc, hoc) => hoc(acc), WrappedComponent);
  };

// ================================
// 4. 业务组件 - TypeScript版本
// ================================

/**
 * 登录组件的Props接口
 */
interface LoginFormProps {}

/**
 * 登录组件
 */
const LoginForm: React.FC<LoginFormProps> = () => {
  const { login, isLoading } = useAuth();
  const [username, setUsername] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [error, setError] = useState<string>("");

  /**
   * 处理登录提交
   */
  const handleSubmit = async (): Promise<void> => {
    const result = await login(username, password);
    if (!result.success) {
      setError(result.error || "登录失败");
    }
  };

  return (
    <div style={{ padding: "40px", maxWidth: "400px", margin: "0 auto" }}>
      <h2>登录系统</h2>

      <div style={{ marginBottom: "15px" }}>
        <label>用户名：</label>
        <select
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          style={{ width: "100%", padding: "8px", marginTop: "5px" }}
        >
          <option value="">选择用户</option>
          <option value="admin">admin (管理员)</option>
          <option value="user">user (普通用户)</option>
          <option value="guest">guest (访客)</option>
        </select>
      </div>

      <div style={{ marginBottom: "15px" }}>
        <label>密码：</label>
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="密码：123"
          style={{ width: "100%", padding: "8px", marginTop: "5px" }}
        />
      </div>

      {error && (
        <div style={{ color: "red", marginBottom: "15px" }}>{error}</div>
      )}

      <button
        onClick={handleSubmit}
        disabled={isLoading}
        style={{
          width: "100%",
          padding: "10px",
          backgroundColor: "#007bff",
          color: "white",
          border: "none",
          borderRadius: "4px",
          cursor: isLoading ? "not-allowed" : "pointer",
        }}
      >
        {isLoading ? "登录中..." : "登录"}
      </button>

      <div style={{ marginTop: "20px", fontSize: "14px", color: "#666" }}>
        <h4>测试账号：</h4>
        <p>admin/123 - 管理员 (所有权限)</p>
        <p>user/123 - 普通用户 (读写权限)</p>
        <p>guest/123 - 访客 (只读权限)</p>
      </div>
    </div>
  );
};

/**
 * 用户信息组件的Props接口
 */
interface UserInfoProps {}

/**
 * 用户信息组件
 */
const UserInfo: React.FC<UserInfoProps> = () => {
  const { currentUser, logout } = useAuth();

  if (!currentUser) {
    return null; // 类型守卫
  }

  return (
    <div
      style={{
        padding: "20px",
        backgroundColor: "#f8f9fa",
        border: "1px solid #dee2e6",
      }}
    >
      <h3>当前用户信息</h3>
      <p>用户名: {currentUser.username}</p>
      <p>角色: {currentUser.role}</p>
      <p>权限: {currentUser.permissions.join(", ")}</p>
      <button
        onClick={logout}
        style={{
          padding: "8px 16px",
          backgroundColor: "#dc3545",
          color: "white",
          border: "none",
          borderRadius: "4px",
        }}
      >
        登出
      </button>
    </div>
  );
};

/**
 * 基础组件Props接口（空接口，可扩展）
 */
interface BaseComponentProps {}

/**
 * 业务组件定义 - 都实现了BaseComponentProps接口
 */
const PublicComponent: React.FC<BaseComponentProps> = () => (
  <div
    style={{
      padding: "20px",
      backgroundColor: "#d4edda",
      border: "1px solid #c3e6cb",
    }}
  >
    <h3>📖 公开内容</h3>
    <p>任何人都可以查看此内容，无需权限控制</p>
  </div>
);

const ProtectedComponent: React.FC<BaseComponentProps> = () => (
  <div
    style={{
      padding: "20px",
      backgroundColor: "#cce5ff",
      border: "1px solid #99d3ff",
    }}
  >
    <h3>🔒 受保护内容</h3>
    <p>只有登录用户才能查看此内容</p>
  </div>
);

const WriteComponent: React.FC<BaseComponentProps> = () => (
  <div
    style={{
      padding: "20px",
      backgroundColor: "#e2d6ff",
      border: "1px solid #c7b3ff",
    }}
  >
    <h3>✏️ 编辑功能</h3>
    <p>需要写权限才能使用此功能</p>
    <button
      style={{
        padding: "5px 10px",
        backgroundColor: "#6f42c1",
        color: "white",
        border: "none",
        borderRadius: "3px",
      }}
    >
      编辑内容
    </button>
  </div>
);

const DeleteComponent: React.FC<BaseComponentProps> = () => (
  <div
    style={{
      padding: "20px",
      backgroundColor: "#ffe6e6",
      border: "1px solid #ffb3b3",
    }}
  >
    <h3>🗑️ 删除功能</h3>
    <p>需要删除权限才能使用此功能</p>
    <button
      style={{
        padding: "5px 10px",
        backgroundColor: "#dc3545",
        color: "white",
        border: "none",
        borderRadius: "3px",
      }}
    >
      删除内容
    </button>
  </div>
);

const AdminComponent: React.FC<BaseComponentProps> = () => (
  <div
    style={{
      padding: "20px",
      backgroundColor: "#fff3e0",
      border: "1px solid #ffe0b3",
    }}
  >
    <h3>👑 管理员专区</h3>
    <p>只有管理员角色才能访问</p>
    <button
      style={{
        padding: "5px 10px",
        backgroundColor: "#ff9800",
        color: "white",
        border: "none",
        borderRadius: "3px",
        marginRight: "10px",
      }}
    >
      用户管理
    </button>
    <button
      style={{
        padding: "5px 10px",
        backgroundColor: "#ff9800",
        color: "white",
        border: "none",
        borderRadius: "3px",
      }}
    >
      系统设置
    </button>
  </div>
);

// ================================
// 5. HOC使用示例 - TypeScript版本
// ================================

/**
 * 使用HOC包装组件 - 类型安全的使用方式
 */

// 基础使用：单个HOC，保持类型安全
const AuthProtectedComponent = withAuth<BaseComponentProps>(ProtectedComponent);

// 权限控制：类型安全的权限检查
const WriteProtectedComponent =
  withPermission("write")<BaseComponentProps>(WriteComponent);
const DeleteProtectedComponent =
  withPermission("delete")<BaseComponentProps>(DeleteComponent);

// 角色控制：支持单个或多个角色
const AdminProtectedComponent =
  withRole("admin")<BaseComponentProps>(AdminComponent);

// 高级使用：组合多个HOC，完整的类型推导
const SuperProtectedComponent = compose<BaseComponentProps>(
  withAuth, // 第一层：必须登录
  withRole("admin"), // 第二层：必须是管理员
  withPermission("delete") // 第三层：必须有删除权限
)(DeleteComponent);

/**
 * 主应用组件的Props接口
 */
interface AppProps {}

/**
 * 主应用组件
 */
const App: React.FC<AppProps> = () => {
  const { isAuthenticated } = useAuth();

  if (!isAuthenticated()) {
    return <LoginForm />;
  }

  return (
    <div style={{ padding: "20px" }}>
      <h1>React HOC 权限管理系统 (TypeScript版本)</h1>

      <UserInfo />

      <div style={{ marginTop: "20px" }}>
        <h2>权限测试区域</h2>

        {/* 所有组件都是类型安全的 */}
        <div style={{ marginBottom: "20px" }}>
          <PublicComponent />
        </div>

        <div style={{ marginBottom: "20px" }}>
          <h4>需要登录：</h4>
          <AuthProtectedComponent />
        </div>

        <div style={{ marginBottom: "20px" }}>
          <h4>需要写权限：</h4>
          <WriteProtectedComponent />
        </div>

        <div style={{ marginBottom: "20px" }}>
          <h4>需要删除权限：</h4>
          <DeleteProtectedComponent />
        </div>

        <div style={{ marginBottom: "20px" }}>
          <h4>需要管理员角色：</h4>
          <AdminProtectedComponent />
        </div>

        <div style={{ marginBottom: "20px" }}>
          <h4>组合权限控制：</h4>
          <SuperProtectedComponent />
        </div>
      </div>

      <div
        style={{
          marginTop: "30px",
          padding: "15px",
          backgroundColor: "#f8f9fa",
          border: "1px solid #dee2e6",
        }}
      >
        <h3>🎯 TypeScript HOC 学习要点</h3>
        <ul>
          <li>
            <strong>泛型HOC：</strong> 保持原组件的props类型
          </li>
          <li>
            <strong>接口定义：</strong> 明确的类型约束和智能提示
          </li>
          <li>
            <strong>类型守卫：</strong> 运行时类型安全检查
          </li>
          <li>
            <strong>枚举类型：</strong> 限制权限和角色的可选值
          </li>
          <li>
            <strong>柯里化类型：</strong> 多层函数的类型推导
          </li>
          <li>
            <strong>组合类型：</strong> 复杂HOC组合的类型安全
          </li>
        </ul>
      </div>
    </div>
  );
};

/**
 * 根组件的Props接口
 */
interface HOCAuthDemoProps {}

/**
 * 根组件
 */
const HOCAuthDemo: React.FC<HOCAuthDemoProps> = () => {
  return (
    <AuthProvider>
      <App />
    </AuthProvider>
  );
};

export default HOCAuthDemo;
