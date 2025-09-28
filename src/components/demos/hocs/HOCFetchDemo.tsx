import React, { useState, useEffect, ComponentType, ReactNode } from 'react';

// ================================
// 1. 类型定义
// ================================

/**
 * API响应的通用接口
 */
interface ApiResponse<T> {
  data: T;
  success: boolean;
  message?: string;
}

/**
 * 数据获取状态接口
 */
interface DataState<T> {
  data: T | null;
  loading: boolean;
  error: string | null;
  refetch: () => void;
}

/**
 * 用户数据接口
 */
interface User {
  id: number;
  name: string;
  email: string;
  avatar: string;
}

/**
 * 文章数据接口
 */
interface Post {
  id: number;
  title: string;
  content: string;
  author: string;
  createdAt: string;
}

/**
 * 产品数据接口
 */
interface Product {
  id: number;
  name: string;
  price: number;
  description: string;
  category: string;
}

/**
 * HOC注入的数据Props类型
 */
interface WithDataProps<T> {
  dataState: DataState<T>;
}

/**
 * API获取函数类型
 */
type ApiFetcher<T> = () => Promise<T>;

/**
 * 缓存接口
 */
interface CacheEntry<T> {
  data: T;
  timestamp: number;
}

// ================================
// 2. 模拟API服务
// ================================

/**
 * 模拟用户数据
 */
const mockUsers: User[] = [
  { id: 1, name: '张三', email: 'zhang@example.com', avatar: '👨' },
  { id: 2, name: '李四', email: 'li@example.com', avatar: '👩' },
  { id: 3, name: '王五', email: 'wang@example.com', avatar: '👨' }
];

/**
 * 模拟文章数据
 */
const mockPosts: Post[] = [
  { id: 1, title: 'React HOC 深入解析', content: 'HOC是React中一个强大的模式...', author: '张三', createdAt: '2024-01-15' },
  { id: 2, title: 'TypeScript 最佳实践', content: 'TypeScript能够提供更好的开发体验...', author: '李四', createdAt: '2024-01-16' },
  { id: 3, title: '前端性能优化指南', content: '性能优化是前端开发的重要课题...', author: '王五', createdAt: '2024-01-17' }
];

/**
 * 模拟产品数据
 */
const mockProducts: Product[] = [
  { id: 1, name: 'iPhone 15', price: 8999, description: '最新的iPhone', category: '手机' },
  { id: 2, name: 'MacBook Pro', price: 15999, description: '专业级笔记本', category: '电脑' },
  { id: 3, name: 'iPad Air', price: 4999, description: '轻薄平板电脑', category: '平板' }
];

/**
 * 模拟API服务类
 */
class ApiService {
  /**
   * 模拟网络延迟
   */
  private static delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  /**
   * 模拟随机失败
   */
  private static shouldFail(failRate: number = 0.1): boolean {
    return Math.random() < failRate;
  }

  /**
   * 获取用户列表
   */
  static async fetchUsers(): Promise<User[]> {
    await this.delay(1000); // 模拟网络延迟
    
    if (this.shouldFail()) {
      throw new Error('获取用户列表失败');
    }
    
    return mockUsers;
  }

  /**
   * 获取文章列表
   */
  static async fetchPosts(): Promise<Post[]> {
    await this.delay(1500);
    
    if (this.shouldFail()) {
      throw new Error('获取文章列表失败');
    }
    
    return mockPosts;
  }

  /**
   * 获取产品列表
   */
  static async fetchProducts(): Promise<Product[]> {
    await this.delay(800);
    
    if (this.shouldFail()) {
      throw new Error('获取产品列表失败');
    }
    
    return mockProducts;
  }

  /**
   * 根据ID获取用户
   */
  static async fetchUserById(id: number): Promise<User> {
    await this.delay(600);
    
    const user = mockUsers.find(u => u.id === id);
    if (!user) {
      throw new Error(`用户 ${id} 不存在`);
    }
    
    return user;
  }
}

// ================================
// 3. 基础数据获取HOC
// ================================

/**
 * 基础数据获取HOC
 * 最简单的数据获取模式 - 组件挂载时获取数据
 * 
 * @param fetcher 数据获取函数
 * @returns HOC函数
 */
const withData = <T, P extends object>(
  fetcher: ApiFetcher<T>
) => (
  WrappedComponent: ComponentType<P & WithDataProps<T>>
): React.FC<P> => {
  
  const WithDataComponent: React.FC<P> = (props) => {
    const [data, setData] = useState<T | null>(null);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);

    /**
     * 获取数据的核心方法
     */
    const fetchData = async (): Promise<void> => {
      try {
        setLoading(true);
        setError(null);
        const result = await fetcher();
        setData(result);
      } catch (err) {
        setError(err instanceof Error ? err.message : '获取数据失败');
      } finally {
        setLoading(false);
      }
    };

    /**
     * 组件挂载时获取数据
     */
    useEffect(() => {
      fetchData();
    }, []);

    /**
     * 构造数据状态对象
     */
    const dataState: DataState<T> = {
      data,
      loading,
      error,
      refetch: fetchData // 提供重新获取数据的方法
    };

    // 将数据状态作为props传递给被包装的组件
    return <WrappedComponent {...props} dataState={dataState} />;
  };

  WithDataComponent.displayName = `withData(${WrappedComponent.displayName || WrappedComponent.name})`;
  return WithDataComponent;
};

// ================================
// 4. 带缓存的数据获取HOC·
// ================================

/**
 * 简单的内存缓存
 */
class SimpleCache {
  private static cache = new Map<string, CacheEntry<any>>();
  private static readonly CACHE_DURATION = 5 * 60 * 1000; // 5分钟

  /**
   * 获取缓存
   */
  static get<T>(key: string): T | null {
    const entry = this.cache.get(key);
    
    if (!entry) {
      return null;
    }

    // 检查缓存是否过期
    const now = Date.now();
    if (now - entry.timestamp > this.CACHE_DURATION) {
      this.cache.delete(key);
      return null;
    }

    return entry.data;
  }

  /**
   * 设置缓存
   */
  static set<T>(key: string, data: T): void {
    this.cache.set(key, {
      data,
      timestamp: Date.now()
    });
  }

  /**
   * 清除缓存
   */
  static clear(key?: string): void {
    if (key) {
      this.cache.delete(key);
    } else {
      this.cache.clear();
    }
  }
}

/**
 * 带缓存的数据获取HOC
 * 增加了缓存机制，避免重复请求相同数据
 * 
 * @param fetcher 数据获取函数
 * @param cacheKey 缓存键名
 * @returns HOC函数
 */
const withCachedData = <T, P extends object>(
  fetcher: ApiFetcher<T>,
  cacheKey: string
) => (
  WrappedComponent: ComponentType<P & WithDataProps<T>>
): React.FC<P> => {
  
  const WithCachedDataComponent: React.FC<P> = (props) => {
    const [data, setData] = useState<T | null>(null);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);

    /**
     * 获取数据 - 带缓存逻辑
     */
    const fetchData = async (forceRefresh: boolean = false): Promise<void> => {
      try {
        setLoading(true);
        setError(null);

        // 如果不是强制刷新，先检查缓存
        if (!forceRefresh) {
          const cachedData = SimpleCache.get<T>(cacheKey);
          if (cachedData) {
            setData(cachedData);
            setLoading(false);
            return;
          }
        }

        // 从API获取数据
        const result = await fetcher();
        setData(result);
        
        // 保存到缓存
        SimpleCache.set(cacheKey, result);
        
      } catch (err) {
        setError(err instanceof Error ? err.message : '获取数据失败');
      } finally {
        setLoading(false);
      }
    };

    /**
     * 组件挂载时获取数据
     */
    useEffect(() => {
      fetchData();
    }, []);

    /**
     * 构造数据状态对象
     */
    const dataState: DataState<T> = {
      data,
      loading,
      error,
      refetch: () => fetchData(true) // 重新获取时强制刷新缓存
    };

    return <WrappedComponent {...props} dataState={dataState} />;
  };

  WithCachedDataComponent.displayName = `withCachedData(${WrappedComponent.displayName || WrappedComponent.name})`;
  return WithCachedDataComponent;
};

// ================================
// 5. 带重试机制的数据获取HOC
// ================================

/**
 * 带重试机制的数据获取HOC
 * 当数据获取失败时，可以自动重试指定次数
 * 
 * @param fetcher 数据获取函数
 * @param maxRetries 最大重试次数
 * @param retryDelay 重试延迟（毫秒）
 * @returns HOC函数
 */
const withRetryData = <T, P extends object>(
  fetcher: ApiFetcher<T>,
  maxRetries: number = 3,
  retryDelay: number = 1000
) => (
  WrappedComponent: ComponentType<P & WithDataProps<T>>
): React.FC<P> => {
  
  const WithRetryDataComponent: React.FC<P> = (props) => {
    const [data, setData] = useState<T | null>(null);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);

    /**
     * 延迟函数
     */
    const delay = (ms: number): Promise<void> => {
      return new Promise(resolve => setTimeout(resolve, ms));
    };

    /**
     * 带重试的数据获取
     */
    const fetchDataWithRetry = async (retryCount: number = 0): Promise<void> => {
      try {
        setLoading(true);
        setError(null);
        
        const result = await fetcher();
        setData(result);
        
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : '获取数据失败';
        
        // 如果还有重试次数，则重试
        if (retryCount < maxRetries) {
          console.log(`数据获取失败，${retryDelay}ms后进行第${retryCount + 1}次重试...`);
          await delay(retryDelay);
          return fetchDataWithRetry(retryCount + 1);
        }
        
        // 重试次数用完，设置错误
        setError(`${errorMessage} (已重试${maxRetries}次)`);
        
      } finally {
        setLoading(false);
      }
    };

    /**
     * 组件挂载时获取数据
     */
    useEffect(() => {
      fetchDataWithRetry();
    }, []);

    /**
     * 构造数据状态对象
     */
    const dataState: DataState<T> = {
      data,
      loading,
      error,
      refetch: () => fetchDataWithRetry()
    };

    return <WrappedComponent {...props} dataState={dataState} />;
  };

  WithRetryDataComponent.displayName = `withRetryData(${WrappedComponent.displayName || WrappedComponent.name})`;
  return WithRetryDataComponent;
};

// ================================
// 6. 多数据源HOC
// ================================

/**
 * 多数据源配置接口
 */
interface MultiDataConfig {
  users: ApiFetcher<User[]>;
  posts: ApiFetcher<Post[]>;
  products: ApiFetcher<Product[]>;
}

/**
 * 多数据源状态接口
 */
interface MultiDataState {
  users: DataState<User[]>;
  posts: DataState<Post[]>;
  products: DataState<Product[]>;
}

/**
 * 多数据源HOC的Props
 */
interface WithMultiDataProps {
  multiDataState: MultiDataState;
}

/**
 * 多数据源HOC
 * 同时获取多个数据源，适合需要多种数据的复杂组件
 * 
 * @param config 多数据源配置
 * @returns HOC函数
 */
const withMultiData = <P extends object>(
  config: MultiDataConfig
) => (
  WrappedComponent: ComponentType<P & WithMultiDataProps>
): React.FC<P> => {
  
  const WithMultiDataComponent: React.FC<P> = (props) => {
    // 用户数据状态
    const [usersData, setUsersData] = useState<User[] | null>(null);
    const [usersLoading, setUsersLoading] = useState<boolean>(true);
    const [usersError, setUsersError] = useState<string | null>(null);

    // 文章数据状态
    const [postsData, setPostsData] = useState<Post[] | null>(null);
    const [postsLoading, setPostsLoading] = useState<boolean>(true);
    const [postsError, setPostsError] = useState<string | null>(null);

    // 产品数据状态
    const [productsData, setProductsData] = useState<Product[] | null>(null);
    const [productsLoading, setProductsLoading] = useState<boolean>(true);
    const [productsError, setProductsError] = useState<string | null>(null);

    /**
     * 获取用户数据
     */
    const fetchUsers = async (): Promise<void> => {
      try {
        setUsersLoading(true);
        setUsersError(null);
        const result = await config.users();
        setUsersData(result);
      } catch (err) {
        setUsersError(err instanceof Error ? err.message : '获取用户数据失败');
      } finally {
        setUsersLoading(false);
      }
    };

    /**
     * 获取文章数据
     */
    const fetchPosts = async (): Promise<void> => {
      try {
        setPostsLoading(true);
        setPostsError(null);
        const result = await config.posts();
        setPostsData(result);
      } catch (err) {
        setPostsError(err instanceof Error ? err.message : '获取文章数据失败');
      } finally {
        setPostsLoading(false);
      }
    };

    /**
     * 获取产品数据
     */
    const fetchProducts = async (): Promise<void> => {
      try {
        setProductsLoading(true);
        setProductsError(null);
        const result = await config.products();
        setProductsData(result);
      } catch (err) {
        setProductsError(err instanceof Error ? err.message : '获取产品数据失败');
      } finally {
        setProductsLoading(false);
      }
    };

    /**
     * 组件挂载时并行获取所有数据
     */
    useEffect(() => {
      // 并行获取所有数据
      Promise.all([
        fetchUsers(),
        fetchPosts(),
        fetchProducts()
      ]);
    }, []);

    /**
     * 构造多数据状态对象
     */
    const multiDataState: MultiDataState = {
      users: {
        data: usersData,
        loading: usersLoading,
        error: usersError,
        refetch: fetchUsers
      },
      posts: {
        data: postsData,
        loading: postsLoading,
        error: postsError,
        refetch: fetchPosts
      },
      products: {
        data: productsData,
        loading: productsLoading,
        error: productsError,
        refetch: fetchProducts
      }
    };

    return <WrappedComponent {...props} multiDataState={multiDataState} />;
  };

  WithMultiDataComponent.displayName = `withMultiData(${WrappedComponent.displayName || WrappedComponent.name})`;
  return WithMultiDataComponent;
};

// ================================
// 7. 业务组件示例
// ================================

/**
 * 用户列表组件的Props
 */
interface UserListProps extends WithDataProps<User[]> {}

/**
 * 用户列表组件
 */
const UserListComponent: React.FC<UserListProps> = ({ dataState }) => {
  const { data, loading, error, refetch } = dataState;

  if (loading) {
    return <div style={{ padding: '20px' }}>🔄 加载用户列表中...</div>;
  }

  if (error) {
    return (
      <div style={{ padding: '20px', border: '1px solid red', backgroundColor: '#ffe6e6' }}>
        ❌ 错误: {error}
        <br />
        <button onClick={refetch} style={{ marginTop: '10px', padding: '5px 10px' }}>
          重试
        </button>
      </div>
    );
  }

  if (!data || data.length === 0) {
    return <div style={{ padding: '20px' }}>📭 暂无用户数据</div>;
  }

  return (
    <div style={{ padding: '20px', border: '1px solid #ccc' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
        <h3>👥 用户列表 ({data.length})</h3>
        <button onClick={refetch} style={{ padding: '5px 10px' }}>
          刷新
        </button>
      </div>
      {data.map(user => (
        <div key={user.id} style={{ marginBottom: '10px', padding: '10px', backgroundColor: '#f5f5f5' }}>
          <span style={{ marginRight: '10px' }}>{user.avatar}</span>
          <strong>{user.name}</strong> - {user.email}
        </div>
      ))}
    </div>
  );
};

/**
 * 文章列表组件的Props
 */
interface PostListProps extends WithDataProps<Post[]> {}

/**
 * 文章列表组件
 */
const PostListComponent: React.FC<PostListProps> = ({ dataState }) => {
  const { data, loading, error, refetch } = dataState;

  if (loading) {
    return <div style={{ padding: '20px' }}>🔄 加载文章列表中...</div>;
  }

  if (error) {
    return (
      <div style={{ padding: '20px', border: '1px solid red', backgroundColor: '#ffe6e6' }}>
        ❌ 错误: {error}
        <br />
        <button onClick={refetch} style={{ marginTop: '10px', padding: '5px 10px' }}>
          重试
        </button>
      </div>
    );
  }

  if (!data || data.length === 0) {
    return <div style={{ padding: '20px' }}>📭 暂无文章数据</div>;
  }

  return (
    <div style={{ padding: '20px', border: '1px solid #ccc' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
        <h3>📝 文章列表 ({data.length})</h3>
        <button onClick={refetch} style={{ padding: '5px 10px' }}>
          刷新
        </button>
      </div>
      {data.map(post => (
        <div key={post.id} style={{ marginBottom: '15px', padding: '15px', backgroundColor: '#f0f8ff', border: '1px solid #e0e0e0' }}>
          <h4 style={{ margin: '0 0 5px 0' }}>{post.title}</h4>
          <p style={{ margin: '5px 0', color: '#666' }}>{post.content}</p>
          <small style={{ color: '#888' }}>作者: {post.author} | 日期: {post.createdAt}</small>
        </div>
      ))}
    </div>
  );
};

/**
 * 产品列表组件的Props
 */
interface ProductListProps extends WithDataProps<Product[]> {}

/**
 * 产品列表组件
 */
const ProductListComponent: React.FC<ProductListProps> = ({ dataState }) => {
  const { data, loading, error, refetch } = dataState;

  if (loading) {
    return <div style={{ padding: '20px' }}>🔄 加载产品列表中...</div>;
  }

  if (error) {
    return (
      <div style={{ padding: '20px', border: '1px solid red', backgroundColor: '#ffe6e6' }}>
        ❌错误: {error}
        <br />
        <button onClick={refetch} style={{ marginTop: '10px', padding: '5px 10px' }}>
          重试
        </button>
      </div>
    );
  }

  if (!data || data.length === 0) {
    return <div style={{ padding: '20px' }}>📭 暂无产品数据</div>;
  }

  return (
    <div style={{ padding: '20px', border: '1px solid #ccc' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
        <h3>🛍️ 产品列表 ({data.length})</h3>
        <button onClick={refetch} style={{ padding: '5px 10px' }}>
          刷新
        </button>
      </div>
      {data.map(product => (
        <div key={product.id} style={{ marginBottom: '10px', padding: '10px', backgroundColor: '#fff3e0', border: '1px solid #ffcc80' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <strong>{product.name}</strong>
              <br />
              <span style={{ color: '#666' }}>{product.description}</span>
              <br />
              <small style={{ color: '#888' }}>分类: {product.category}</small>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: '18px', fontWeight: 'bold', color: '#ff5722' }}>
                ¥{product.price}
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

/**
 * 仪表板组件的Props
 */
interface DashboardProps extends WithMultiDataProps {}

/**
 * 仪表板组件 - 展示多种数据
 */
const DashboardComponent: React.FC<DashboardProps> = ({ multiDataState }) => {
  const { users, posts, products } = multiDataState;

  return (
    <div style={{ padding: '20px' }}>
      <h2>📊 数据仪表板</h2>
      
      {/* 数据统计卡片 */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '20px', marginBottom: '30px' }}>
        <div style={{ padding: '20px', backgroundColor: '#e3f2fd', border: '1px solid #90caf9', textAlign: 'center' }}>
          <h3>👥 用户总数</h3>
          <div style={{ fontSize: '24px', fontWeight: 'bold' }}>
            {users.loading ? '...' : users.error ? 'Error' : users.data?.length || 0}
          </div>
          {users.error && <div style={{ fontSize: '12px', color: 'red' }}>加载失败</div>}
        </div>
        
        <div style={{ padding: '20px', backgroundColor: '#f3e5f5', border: '1px solid #ce93d8', textAlign: 'center' }}>
          <h3>📝 文章总数</h3>
          <div style={{ fontSize: '24px', fontWeight: 'bold' }}>
            {posts.loading ? '...' : posts.error ? 'Error' : posts.data?.length || 0}
          </div>
          {posts.error && <div style={{ fontSize: '12px', color: 'red' }}>加载失败</div>}
        </div>
        
        <div style={{ padding: '20px', backgroundColor: '#fff3e0', border: '1px solid '#ffcc80', textAlign: 'center' }}>
          <h3>🛍️ 产品总数</h3>
          <div style={{ fontSize: '24px', fontWeight: 'bold' }}>
            {products.loading ? '...' : products.error ? 'Error' : products.data?.length || 0}
          </div>
          {products.error && <div style={{ fontSize: '12px', color: 'red' }}>加载失败</div>}
        </div>
      </div>

      {/* 详细数据列表 */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '20px' }}>
        <div>
          <UserListComponent dataState={users} />
        </div>
        <div>
          <PostListComponent dataState={posts} />
        </div>
        <div>
          <ProductListComponent dataState={products} />
        </div>
      </div>
    </div>
  );
};

// ================================
// 8. HOC使用示例
// ================================

/**
 * 使用不同的HOC包装组件
 */

// 基础数据获取
const UserListWithData = withData<User[], {}>(ApiService.fetchUsers)(UserListComponent);

// 带缓存的数据获取
const PostListWithCachedData = withCachedData<Post[], {}>(
  ApiService.fetchPosts, 
  'posts-cache'
)(PostListComponent);

// 带重试机制的数据获取
const ProductListWithRetry = withRetryData<Product[], {}>(
  ApiService.fetchProducts,
  3, // 最大重试3次
  2000 // 每次重试间隔2秒
)(ProductListComponent);

// 多数据源获取
const DashboardWithMultiData = withMultiData<{}>({
  users: ApiService.fetchUsers,
  posts: ApiService.fetchPosts,
  products: ApiService.fetchProducts
})(DashboardComponent);

// ================================
// 9. 主应用组件
// ================================

/**
 * 主应用组件
 */
const App: React.FC = () => {
  const [activeDemo, setActiveDemo] = useState<string>('basic');

  /**
   * 清除所有缓存
   */
  const clearCache = (): void => {
    SimpleCache.clear();
    alert('缓存已清除');
  };

  return (
    <div style={{ padding: '20px' }}>
      <h1>🚀 React 数据获取 HOC 示例 (TypeScript)</h1>
      
      {/* 演示选择器 */}
      <div style={{ marginBottom: '30px', padding: '20px', backgroundColor: '#f5f5f5', border: '1px solid #ddd' }}>
        <h3>选择演示类型：</h3>
        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <button 
            onClick={() => setActiveDemo('basic')}
            style={{ 
              padding: '10px 15px', 
              backgroundColor: activeDemo === 'basic' ? '#007bff' : '#6c757d',
              color: 'white',
              border: 'none',
              borderRadius: '4px'
            }}
          >
            基础数据获取
          </button>
          <button 
            onClick={() => setActiveDemo('cached')}
            style={{ 
              padding: '10px 15px', 
              backgroundColor: activeDemo === 'cached' ? '#007bff' : '#6c757d',
              color: 'white',
              border: 'none',
              borderRadius: '4px'
            }}
          >
            缓存数据获取
          </button>
          <button 
            onClick={() => setActiveDemo('retry')}
            style={{ 
              padding: '10px 15px', 
              backgroundColor: activeDemo === 'retry' ? '#007bff' : '#6c757d',
              color: 'white',
              border: 'none',
              borderRadius: '4px'
            }}
          >
            重试数据获取
          </button>
          <button 
            onClick={() => setActiveDemo('multi')}
            style={{ 
              padding: '10px 15px', 
              backgroundColor: activeDemo === 'multi' ? '#007bff' : '#6c757d',
              color: 'white',
              border: 'none',
              borderRadius: '4px'
            }}
          >
            多数据源获取
          </button>
          <button 
            onClick={clearCache}
            style={{ 
              padding: '10px 15px', 
              backgroundColor: '#dc3545',
              color: 'white',
              border: 'none',
              borderRadius: '4px'
            }}
          >
            清除缓存
          </button>
        </div>
      </div>

      {/* 演示内容 */}
      <div>
        {activeDemo === 'basic' && (
          <div>
            <h2>📝 基础数据获取 HOC</h2>
            <p>最简单的数据获取模式，组件挂载时自动获取数据。</p>
            <UserListWithData />
          </div>
        )}

        {activeDemo === 'cached' && (
          <div>
            <h2>💾 带缓存的数据获取 HOC</h2>
            <p>增加了缓存机制，避免重复请求。缓存有效期5分钟。</p>
            <PostListWithCachedData />
          </div>
        )}

        {activeDemo === 'retry' && (
          <div>
            <h2>🔄 带重试机制的数据获取 HOC</h2>
            <p>当请求失败时，自动重试最多3次，每次间隔2秒。</p>
            <ProductListWithRetry />
          </div>
        )}

        {activeDemo === 'multi' && (
          <div>
            <h2>🎯 多数据源获取 HOC</h2>
            <p>同时获取多种类型的数据，适合复杂的仪表板组件。</p>
            <DashboardWithMultiData />
          </div>
        )}
      </div>

      {/* 学习要点 */}
      <div style={{ marginTop: '40px', padding: '20px', backgroundColor: '#f8f9fa', border: '1px solid #dee2e6' }}>
        <h3>🎯 数据获取 HOC 学习要点</h3>
        <ul>
          <li><strong>关注点分离：</strong> 数据获取逻辑与UI渲染逻辑分离</li>
          <li><strong>状态管理：</strong> 统一处理loading、error、data状态</li>
          <li><strong>缓存策略：</strong> 避免重复请求，提升性能</li>
          <li><strong>错误处理：</strong> 优雅的错误处理和重试机制</li>
          <li><strong>类型安全：</strong> TypeScript提供完整的类型推导</li>
          <li><strong>可复用性：</strong> 一次编写，多处使用</li>
          <li><strong>组合能力：</strong> 可以与其他HOC组合使用</li>
        </ul>

        <h4>🛠️ 实际应用场景：</h4>
        <ul>
          <li>API数据获取和状态管理</li>
          <li>列表页面的数据加载</li>
          <li>复杂表单的数据预填充</li>
          <li>仪表板的多数据源整合</li>
          <li>数据缓存和离线支持</li>
        </ul>
      </div>
    </div>
  );
};

export default App;