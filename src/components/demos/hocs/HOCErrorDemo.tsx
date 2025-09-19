import React, { Component, ComponentType, ReactNode, ErrorInfo } from 'react';

// ================================
// 1. 类型定义
// ================================

/**
 * 错误信息接口
 */
interface ErrorDetails {
  message: string;
  stack?: string;
  componentStack?: string | null;
  timestamp: Date;
  userAgent: string;
  url: string;
}

/**
 * 错误边界状态接口
 */
interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
  errorInfo: ErrorInfo | null;
  errorId: string | null;
}

/**
 * 错误报告函数类型
 */
type ErrorReporter = (errorDetails: ErrorDetails) => void;

/**
 * 自定义错误UI组件的Props
 */
interface ErrorFallbackProps {
  error: Error;
  errorInfo: ErrorInfo;
  resetError: () => void;
  errorId: string;
}

/**
 * 错误边界配置接口
 */
interface ErrorBoundaryConfig {
  fallback?: ComponentType<ErrorFallbackProps>;
  onError?: ErrorReporter;
  enableRetry?: boolean;
  retryText?: string;
  level?: 'page' | 'section' | 'component';
}

// ================================
// 2. 默认错误UI组件
// ================================

/**
 * 简单的错误展示组件
 */
const SimpleErrorFallback: React.FC<ErrorFallbackProps> = ({ 
  error, 
  resetError, 
  errorId 
}) => (
  <div style={{ 
    padding: '20px', 
    border: '2px solid #ff6b6b', 
    borderRadius: '8px',
    backgroundColor: '#ffe0e0',
    color: '#d63031'
  }}>
    <h3>❌ 组件渲染出错</h3>
    <p><strong>错误信息:</strong> {error.message}</p>
    <p><strong>错误ID:</strong> {errorId}</p>
    <button 
      onClick={resetError}
      style={{
        padding: '8px 16px',
        backgroundColor: '#ff6b6b',
        color: 'white',
        border: 'none',
        borderRadius: '4px',
        cursor: 'pointer'
      }}
    >
      🔄 重试
    </button>
  </div>
);

/**
 * 详细的错误展示组件
 */
const DetailedErrorFallback: React.FC<ErrorFallbackProps> = ({ 
  error, 
  errorInfo, 
  resetError, 
  errorId 
}) => (
  <div style={{ 
    padding: '20px', 
    border: '2px solid #ff6b6b', 
    borderRadius: '8px',
    backgroundColor: '#ffe0e0',
    fontFamily: 'monospace'
  }}>
    <h3 style={{ color: '#d63031', marginTop: 0 }}>🚨 组件错误详情</h3>
    
    <div style={{ marginBottom: '15px' }}>
      <strong>错误ID:</strong> <code>{errorId}</code>
    </div>
    
    <div style={{ marginBottom: '15px' }}>
      <strong>错误消息:</strong>
      <pre style={{ 
        backgroundColor: '#f8f8f8', 
        padding: '10px', 
        borderRadius: '4px',
        overflowX: 'auto'
      }}>
        {error.message}
      </pre>
    </div>

    <div style={{ marginBottom: '15px' }}>
      <strong>错误堆栈:</strong>
      <pre style={{ 
        backgroundColor: '#f8f8f8', 
        padding: '10px', 
        borderRadius: '4px',
        fontSize: '12px',
        overflowX: 'auto',
        maxHeight: '200px',
        overflow: 'auto'
      }}>
        {error.stack}
      </pre>
    </div>

    <div style={{ marginBottom: '15px' }}>
      <strong>组件堆栈:</strong>
      <pre style={{ 
        backgroundColor: '#f8f8f8', 
        padding: '10px', 
        borderRadius: '4px',
        fontSize: '12px',
        overflowX: 'auto',
        maxHeight: '150px',
        overflow: 'auto'
      }}>
        {errorInfo.componentStack}
      </pre>
    </div>

    <div style={{ display: 'flex', gap: '10px' }}>
      <button 
        onClick={resetError}
        style={{
          padding: '8px 16px',
          backgroundColor: '#00b894',
          color: 'white',
          border: 'none',
          borderRadius: '4px',
          cursor: 'pointer'
        }}
      >
        🔄 重试
      </button>
      
      <button 
        onClick={() => window.location.reload()}
        style={{
          padding: '8px 16px',
          backgroundColor: '#0984e3',
          color: 'white',
          border: 'none',
          borderRadius: '4px',
          cursor: 'pointer'
        }}
      >
        🔃 刷新页面
      </button>
    </div>
  </div>
);

/**
 * 用户友好的错误展示组件
 */
const UserFriendlyErrorFallback: React.FC<ErrorFallbackProps> = ({ 
  resetError,
  errorId 
}) => (
  <div style={{ 
    padding: '40px', 
    textAlign: 'center',
    border: '1px solid #ffa726',
    borderRadius: '8px',
    backgroundColor: '#fff3e0'
  }}>
    <div style={{ fontSize: '48px', marginBottom: '20px' }}>😵</div>
    <h3 style={{ color: '#f57c00', marginBottom: '15px' }}>
      哎呀，出了点小问题！
    </h3>
    <p style={{ color: '#666', marginBottom: '20px' }}>
      我们的工程师已经收到错误报告，正在努力修复中。
    </p>
    <p style={{ fontSize: '12px', color: '#999', marginBottom: '20px' }}>
      错误追踪ID: {errorId}
    </p>
    <button 
      onClick={resetError}
      style={{
        padding: '12px 24px',
        backgroundColor: '#ff9800',
        color: 'white',
        border: 'none',
        borderRadius: '6px',
        cursor: 'pointer',
        fontSize: '16px'
      }}
    >
      再试一次
    </button>
  </div>
);

// ================================
// 3. 错误报告服务
// ================================

/**
 * 错误报告服务
 */
class ErrorReportingService {
  /**
   * 生成唯一错误ID
   */
  static generateErrorId(): string {
    return `error_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  /**
   * 上报错误到控制台（模拟）
   */
  static reportToConsole(errorDetails: ErrorDetails): void {
    console.group('🚨 Error Report');
    console.error('Message:', errorDetails.message);
    console.error('Stack:', errorDetails.stack);
    console.error('Component Stack:', errorDetails.componentStack);
    console.error('Timestamp:', errorDetails.timestamp);
    console.error('User Agent:', errorDetails.userAgent);
    console.error('URL:', errorDetails.url);
    console.groupEnd();
  }

  /**
   * 上报错误到外部服务（模拟）
   */
  static reportToService(errorDetails: ErrorDetails): void {
    // 模拟向错误监控服务发送数据
    console.log('📤 Sending error to monitoring service...', {
      errorId: `ERR_${Date.now()}`,
      message: errorDetails.message,
      timestamp: errorDetails.timestamp.toISOString(),
      userAgent: errorDetails.userAgent,
      url: errorDetails.url
    });
    
    // 实际项目中这里会是真实的API调用
    // fetch('/api/errors', {
    //   method: 'POST',
    //   headers: { 'Content-Type': 'application/json' },
    //   body: JSON.stringify(errorDetails)
    // });
  }

  /**
   * 上报错误到本地存储（用于离线场景）
   */
  static reportToLocalStorage(errorDetails: ErrorDetails): void {
    try {
      const errors = JSON.parse(localStorage.getItem('errorReports') || '[]');
      errors.push({
        ...errorDetails,
        timestamp: errorDetails.timestamp.toISOString()
      });
      
      // 只保留最近50个错误
      if (errors.length > 50) {
        errors.splice(0, errors.length - 50);
      }
      
      localStorage.setItem('errorReports', JSON.stringify(errors));
      console.log('💾 Error saved to localStorage');
    } catch (e) {
      console.warn('Failed to save error to localStorage:', e);
    }
  }
}

// ================================
// 4. 错误边界类组件
// ================================

/**
 * 错误边界类组件
 * React错误边界必须是类组件，因为需要使用特定的生命周期方法
 */
class ErrorBoundaryClass extends Component<
  {
    children: ReactNode;
    fallback: ComponentType<ErrorFallbackProps>;
    onError?: ErrorReporter;
    level: string;
  },
  ErrorBoundaryState
> {
  private retryTimeoutId: number | null = null;

  constructor(props: any) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
      errorInfo: null,
      errorId: null
    };
  }

  /**
   * 静态方法：从错误中派生状态
   */
  static getDerivedStateFromError(error: Error): Partial<ErrorBoundaryState> {
    return {
      hasError: true,
      error,
      errorId: ErrorReportingService.generateErrorId()
    };
  }

  /**
   * 捕获错误并处理
   */
  componentDidCatch(error: Error, errorInfo: ErrorInfo): void {
    // 更新状态
    this.setState({
      errorInfo
    });

    // 构造错误详情
    const errorDetails: ErrorDetails = {
      message: error.message,
      stack: error.stack,
      componentStack: errorInfo.componentStack,
      timestamp: new Date(),
      userAgent: navigator.userAgent,
      url: window.location.href
    };

    // 报告错误
    if (this.props.onError) {
      this.props.onError(errorDetails);
    }

    // 默认报告到控制台
    ErrorReportingService.reportToConsole(errorDetails);
  }

  /**
   * 重置错误状态
   */
  resetError = (): void => {
    this.setState({
      hasError: false,
      error: null,
      errorInfo: null,
      errorId: null
    });
  };

  /**
   * 组件卸载时清理
   */
  componentWillUnmount(): void {
    if (this.retryTimeoutId) {
      clearTimeout(this.retryTimeoutId);
    }
  }

  render(): ReactNode {
    if (this.state.hasError && this.state.error && this.state.errorInfo && this.state.errorId) {
      // 渲染错误UI
      const FallbackComponent = this.props.fallback;
      return (
        <FallbackComponent
          error={this.state.error}
          errorInfo={this.state.errorInfo}
          resetError={this.resetError}
          errorId={this.state.errorId}
        />
      );
    }

    // 正常渲染子组件
    return this.props.children;
  }
}

// ================================
// 5. HOC实现
// ================================

/**
 * 基础错误边界HOC
 * 使用简单的错误UI
 */
const withErrorBoundary = <P extends object>(
  WrappedComponent: ComponentType<P>
): React.FC<P> => {
  const WithErrorBoundaryComponent: React.FC<P> = (props) => {
    return (
      <ErrorBoundaryClass 
        fallback={SimpleErrorFallback}
        level="component"
      >
        <WrappedComponent {...props} />
      </ErrorBoundaryClass>
    );
  };

  WithErrorBoundaryComponent.displayName = `withErrorBoundary(${WrappedComponent.displayName || WrappedComponent.name})`;
  return WithErrorBoundaryComponent;
};

/**
 * 可配置的错误边界HOC
 * 支持自定义错误UI和错误处理
 */
const withCustomErrorBoundary = <P extends object>(
  config: ErrorBoundaryConfig
) => (
  WrappedComponent: ComponentType<P>
): React.FC<P> => {
  
  const WithCustomErrorBoundaryComponent: React.FC<P> = (props) => {
    const {
      fallback = SimpleErrorFallback,
      onError,
      level = 'component'
    } = config;

    return (
      <ErrorBoundaryClass 
        fallback={fallback}
        onError={onError}
        level={level}
      >
        <WrappedComponent {...props} />
      </ErrorBoundaryClass>
    );
  };

  WithCustomErrorBoundaryComponent.displayName = `withCustomErrorBoundary(${WrappedComponent.displayName || WrappedComponent.name})`;
  return WithCustomErrorBoundaryComponent;
};

/**
 * 详细错误边界HOC
 * 显示详细的错误信息，适合开发环境
 */
const withDetailedErrorBoundary = <P extends object>(
  WrappedComponent: ComponentType<P>
): React.FC<P> => {
  const WithDetailedErrorBoundaryComponent: React.FC<P> = (props) => {
    return (
      <ErrorBoundaryClass 
        fallback={DetailedErrorFallback}
        onError={ErrorReportingService.reportToService}
        level="component"
      >
        <WrappedComponent {...props} />
      </ErrorBoundaryClass>
    );
  };

  WithDetailedErrorBoundaryComponent.displayName = `withDetailedErrorBoundary(${WrappedComponent.displayName || WrappedComponent.name})`;
  return WithDetailedErrorBoundaryComponent;
};

/**
 * 用户友好的错误边界HOC
 * 显示用户友好的错误信息，适合生产环境
 */
const withUserFriendlyErrorBoundary = <P extends object>(
  WrappedComponent: ComponentType<P>
): React.FC<P> => {
  const WithUserFriendlyErrorBoundaryComponent: React.FC<P> = (props) => {
    return (
      <ErrorBoundaryClass 
        fallback={UserFriendlyErrorFallback}
        onError={(errorDetails) => {
          ErrorReportingService.reportToService(errorDetails);
          ErrorReportingService.reportToLocalStorage(errorDetails);
        }}
        level="component"
      >
        <WrappedComponent {...props} />
      </ErrorBoundaryClass>
    );
  };

  WithUserFriendlyErrorBoundaryComponent.displayName = `withUserFriendlyErrorBoundary(${WrappedComponent.displayName || WrappedComponent.name})`;
  return WithUserFriendlyErrorBoundaryComponent;
};

// ================================
// 6. 组合错误边界HOC
// ================================

/**
 * 多级错误边界HOC
 * 可以组合多个错误边界，形成错误处理的层级结构
 */
const withMultiLevelErrorBoundary = <P extends object>(
  configs: ErrorBoundaryConfig[]
) => (
  WrappedComponent: ComponentType<P>
): React.FC<P> => {
  
  const WithMultiLevelErrorBoundaryComponent: React.FC<P> = (props) => {
    // 从外到内嵌套多个错误边界
    return configs.reduceRight(
      (acc, config) => (
        <ErrorBoundaryClass 
          fallback={config.fallback || SimpleErrorFallback}
          onError={config.onError}
          level={config.level || 'component'}
        >
          {acc}
        </ErrorBoundaryClass>
      ),
      <WrappedComponent {...props} />
    );
  };

  WithMultiLevelErrorBoundaryComponent.displayName = `withMultiLevelErrorBoundary(${WrappedComponent.displayName || WrappedComponent.name})`;
  return WithMultiLevelErrorBoundaryComponent;
};

// ================================
// 7. 测试组件 - 故意制造错误
// ================================

/**
 * 正常工作的组件
 */
const NormalComponent: React.FC = () => (
  <div style={{ padding: '20px', backgroundColor: '#d4edda', border: '1px solid #c3e6cb' }}>
    <h3>✅ 正常组件</h3>
    <p>这个组件工作正常，没有任何错误。</p>
    <button style={{ padding: '8px 16px', backgroundColor: '#28a745', color: 'white', border: 'none', borderRadius: '4px' }}>
      正常按钮
    </button>
  </div>
);

/**
 * 立即抛出错误的组件
 */
const ImmediateErrorComponent: React.FC = () => {
  // 故意抛出错误
  throw new Error('这是一个立即抛出的测试错误！');
  
  return <div>这里永远不会被渲染</div>;
};

/**
 * 点击时抛出错误的组件
 */
const ClickErrorComponent: React.FC = () => {
  const [shouldError, setShouldError] = React.useState(false);

  if (shouldError) {
    throw new Error('点击按钮触发的错误！');
  }

  return (
    <div style={{ padding: '20px', backgroundColor: '#fff3cd', border: '1px solid #ffeaa7' }}>
      <h3>⚠️ 点击错误组件</h3>
      <p>点击下面的按钮会触发一个错误。</p>
      <button 
        onClick={() => setShouldError(true)}
        style={{ 
          padding: '8px 16px', 
          backgroundColor: '#ffc107', 
          color: 'black', 
          border: 'none', 
          borderRadius: '4px',
          cursor: 'pointer'
        }}
      >
        💥 点击触发错误
      </button>
    </div>
  );
};

/**
 * 异步错误组件
 */
const AsyncErrorComponent: React.FC = () => {
  const [status, setStatus] = React.useState<'idle' | 'loading' | 'error'>('idle');

  const triggerAsyncError = async () => {
    setStatus('loading');
    
    try {
      // 模拟异步操作
      await new Promise((_, reject) => 
        setTimeout(() => reject(new Error('异步操作失败')), 1000)
      );
    } catch (error) {
      setStatus('error');
      // 注意：异步错误不会被错误边界捕获
      // 需要在组件内部处理
      throw error;
    }
  };

  if (status === 'error') {
    throw new Error('异步操作中发生错误！');
  }

  return (
    <div style={{ padding: '20px', backgroundColor: '#f8d7da', border: '1px solid #f5c6cb' }}>
      <h3>🔄 异步错误组件</h3>
      <p>这会触发一个异步错误（1秒后）。</p>
      <button 
        onClick={triggerAsyncError}
        disabled={status === 'loading'}
        style={{ 
          padding: '8px 16px', 
          backgroundColor: status === 'loading' ? '#6c757d' : '#dc3545', 
          color: 'white', 
          border: 'none', 
          borderRadius: '4px',
          cursor: status === 'loading' ? 'not-allowed' : 'pointer'
        }}
      >
        {status === 'loading' ? '⏳ 处理中...' : '🚀 触发异步错误'}
      </button>
    </div>
  );
};

/**
 * 随机错误组件
 */
const RandomErrorComponent: React.FC = () => {
  const [renderCount, setRenderCount] = React.useState(0);

  // 30% 概率抛出错误
  if (Math.random() < 0.3) {
    throw new Error(`随机错误 #${renderCount} - 运气不好！`);
  }

  return (
    <div style={{ padding: '20px', backgroundColor: '#e2d6ff', border: '1px solid #c7b3ff' }}>
      <h3>🎲 随机错误组件</h3>
      <p>这个组件有30%的概率在渲染时抛出错误。</p>
      <p>当前渲染次数: {renderCount}</p>
      <button 
        onClick={() => setRenderCount(c => c + 1)}
        style={{ 
          padding: '8px 16px', 
          backgroundColor: '#6f42c1', 
          color: 'white', 
          border: 'none', 
          borderRadius: '4px',
          cursor: 'pointer'
        }}
      >
        🎰 重新渲染（碰运气）
      </button>
    </div>
  );
};

// ================================
// 8. HOC使用示例
// ================================

/**
 * 使用不同错误边界HOC包装的组件
 */

// 基础错误边界
const NormalWithBasicErrorBoundary = withErrorBoundary(NormalComponent);
const ImmediateErrorWithBasicBoundary = withErrorBoundary(ImmediateErrorComponent);

// 详细错误边界（开发环境）
const ClickErrorWithDetailedBoundary = withDetailedErrorBoundary(ClickErrorComponent);
const AsyncErrorWithDetailedBoundary = withDetailedErrorBoundary(AsyncErrorComponent);

// 用户友好错误边界（生产环境）
const RandomErrorWithUserFriendlyBoundary = withUserFriendlyErrorBoundary(RandomErrorComponent);

// 自定义错误边界
const CustomErrorWithCustomBoundary = withCustomErrorBoundary({
  fallback: ({ error, resetError, errorId }) => (
    <div style={{ 
      padding: '30px', 
      backgroundColor: '#1a1a1a', 
      color: '#00ff00', 
      fontFamily: 'Courier New, monospace',
      border: '2px solid #00ff00',
      borderRadius: '8px'
    }}>
      <div style={{ fontSize: '20px', marginBottom: '10px' }}>🖥️ SYSTEM ERROR</div>
      <div style={{ marginBottom: '10px' }}>ERROR_CODE: {errorId}</div>
      <div style={{ marginBottom: '10px' }}>MESSAGE: {error.message}</div>
      <div style={{ marginBottom: '20px' }}>STATUS: SYSTEM_FAILURE</div>
      <button 
        onClick={resetError}
        style={{
          padding: '10px 20px',
          backgroundColor: '#00ff00',
          color: '#1a1a1a',
          border: 'none',
          borderRadius: '4px',
          fontFamily: 'Courier New, monospace',
          cursor: 'pointer'
        }}
      >
        [RESTART_SYSTEM]
      </button>
    </div>
  ),
  onError: (errorDetails) => {
    console.log('🎯 Custom error handler:', errorDetails);
    ErrorReportingService.reportToLocalStorage(errorDetails);
  },
  level: 'component'
})(ImmediateErrorComponent);

// 多级错误边界
const MultiLevelErrorComponent = withMultiLevelErrorBoundary([
  {
    fallback: ({ error, resetError }) => (
      <div style={{ padding: '20px', backgroundColor: '#ffebee', border: '2px solid #f44336' }}>
        <h4>🛡️ 第一级错误边界</h4>
        <p>错误: {error.message}</p>
        <button onClick={resetError}>重试</button>
      </div>
    ),
    level: 'section'
  },
  {
    fallback: ({ error, resetError }) => (
      <div style={{ padding: '30px', backgroundColor: '#e8f5e8', border: '3px solid #4caf50' }}>
        <h3>🛡️ 第二级错误边界（备用）</h3>
        <p>如果你看到这个，说明第一级错误边界也失败了！</p>
        <p>错误: {error.message}</p>
        <button onClick={resetError}>重新启动</button>
      </div>
    ),
    level: 'page'
  }
])(ImmediateErrorComponent);

// ================================
// 9. 主应用组件
// ================================

/**
 * 主应用组件
 */
const App: React.FC = () => {
  const [activeDemo, setActiveDemo] = React.useState<string>('normal');

  /**
   * 清除本地错误日志
   */
  const clearErrorLogs = (): void => {
    localStorage.removeItem('errorReports');
    alert('错误日志已清除');
  };

  /**
   * 查看本地错误日志
   */
  const viewErrorLogs = (): void => {
    const logs = localStorage.getItem('errorReports');
    if (logs) {
      const parsedLogs = JSON.parse(logs);
      console.table(parsedLogs);
      alert(`发现 ${parsedLogs.length} 条错误日志，请查看控制台`);
    } else {
      alert('暂无错误日志');
    }
  };

  const demos = [
    { key: 'normal', name: '正常组件', component: NormalWithBasicErrorBoundary },
    { key: 'immediate', name: '立即错误', component: ImmediateErrorWithBasicBoundary },
    { key: 'click', name: '点击错误（详细）', component: ClickErrorWithDetailedBoundary },
    { key: 'async', name: '异步错误（详细）', component: AsyncErrorWithDetailedBoundary },
    { key: 'random', name: '随机错误（用户友好）', component: RandomErrorWithUserFriendlyBoundary },
    { key: 'custom', name: '自定义UI', component: CustomErrorWithCustomBoundary },
    { key: 'multilevel', name: '多级错误边界', component: MultiLevelErrorComponent }
  ];

  const ActiveComponent = demos.find(demo => demo.key === activeDemo)?.component || NormalWithBasicErrorBoundary;

  return (
    <div style={{ padding: '20px' }}>
      <h1>🚨 React 错误边界 HOC 示例 (TypeScript)</h1>
      
      {/* 演示选择器 */}
      <div style={{ marginBottom: '30px', padding: '20px', backgroundColor: '#f5f5f5', border: '1px solid #ddd' }}>
        <h3>选择错误边界演示：</h3>
        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', marginBottom: '15px' }}>
          {demos.map(demo => (
            <button 
              key={demo.key}
              onClick={() => setActiveDemo(demo.key)}
              style={{ 
                padding: '10px 15px', 
                backgroundColor: activeDemo === demo.key ? '#007bff' : '#6c757d',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                cursor: 'pointer'
              }}
            >
              {demo.name}
            </button>
          ))}
        </div>
        
        <div style={{ display: 'flex', gap: '10px' }}>
          <button 
            onClick={viewErrorLogs}
            style={{ 
              padding: '8px 16px', 
              backgroundColor: '#17a2b8',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer'
            }}
          >
            📋 查看错误日志
          </button>
          
          <button 
            onClick={clearErrorLogs}
            style={{ 
              padding: '8px 16px', 
              backgroundColor: '#dc3545',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer'
            }}
          >
            🗑️ 清除错误日志
          </button>
        </div>
      </div>

      {/* 演示区域 */}
      <div style={{ marginBottom: '30px' }}>
        <h2>📱 演示区域</h2>
        <div style={{ border: '2px dashed #ccc', padding: '20px', minHeight: '200px' }}>
          <ActiveComponent />
        </div>
      </div>

      {/* 学习要点 */}
      <div style={{ marginTop: '40px', padding: '20px', backgroundColor: '#f8f9fa', border: '1px solid #dee2e6' }}>
        <h3>🎯 错误边界 HOC 学习要点</h3>
        
        <h4>🔍 核心概念：</h4>
        <ul>
          <li><strong>错误边界：</strong> 捕获子组件树中的JavaScript错误</li>
          <li><strong>优雅降级：</strong> 在错误发生时显示备用UI</li>
          <li><strong>错误上报：</strong> 将错误信息发送到监控服务</li>
          <li><strong>用户体验：</strong> 避免白屏，提供友好的错误提示</li>
        </ul>

        <h4>⚡ HOC优势：</h4>
        <ul>
          <li><strong>复用性：</strong> 一次编写，多处使用</li>
          <li><strong>关注点分离：</strong> 错误处理逻辑与业务逻辑分离</li>
          <li><strong>可配置：</strong> 支持自定义错误UI和处理逻辑</li>
          <li><strong>组合能力：</strong> 可以组合多个错误边界形成层级</li>
        </ul>

        <h4>🛠️ 实际应用场景：</h4>
        <ul>
          <li>页面级错误边界 - 防止整个应用崩溃</li>
          <li>组件级错误边界 - 隔离单个组件的错误</li>
          <li>路由级错误边界 - 保护路由组件</li>
          <li>第三方组件包装 - 防止外部组件影响应用</li>
          <li>生产环境监控 - 收集真实用户的错误信息</li>
        </ul>

        <h4>⚠️ 注意事项：</h4>
        <ul>
          <li>错误边界只能捕获<strong>渲染过程</strong>中的错误</li>
          <li><strong>异步错误</strong>（Promise、setTimeout）需要额外处理</li>
          <li><strong>事件处理器</strong>中的错误不会被捕获</li>
          <li>错误边界<strong>必须是类组件</strong>（React 18之前）</li>
        </ul>

        <h4>🔧 最佳实践：</h4>
        <ul>
          <li>在应用的多个层级设置错误边界</li>
          <li>开发环境显示详细错误，生产环境显示友好提示</li>
          <li>将错误信息上报到监控系统</li>
          <li>提供重试机制，让用户有恢复的机会</li>
          <li>根据错误级别设置不同的fallback UI</li>
        </ul>
      </div>
    </div>
  );
};

export default App;