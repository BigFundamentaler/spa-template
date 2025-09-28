import { useState } from 'react';
import { Link } from 'react-router-dom';
import ImmerDemo from '@demos/case-immer/index';
import ProjectManagementDemo from '@demos/case-immer/ProjectManagementDemo';

type DemoSection = 'immer' | 'hocs' | 'overview';

const Demos: React.FC = () => {
  const [activeSection, setActiveSection] = useState<DemoSection>('immer');

  const sectionStyle = {
    marginBottom: '20px',
    padding: '10px',
    backgroundColor: '#f9f9f9',
    borderRadius: '5px'
  };

  const buttonStyle = {
    margin: '5px',
    padding: '8px 16px',
    backgroundColor: '#007bff',
    color: 'white',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer'
  };

  const activeButtonStyle = {
    ...buttonStyle,
    backgroundColor: '#0056b3'
  };

  const renderActiveSection = () => {
    switch (activeSection) {
      case 'immer':
        return <div>
          <ImmerDemo></ImmerDemo>
          <ProjectManagementDemo></ProjectManagementDemo>
        </div>;
      case 'hocs':
        return (
          <div>
            <h3>HOC 示例</h3>
            <p>高阶组件相关示例...</p>
            <p>可以在这里展示 HOCAuthDemo、HOCErrorDemo、HOCFetchDemo 等组件</p>
          </div>
        );
      case 'overview':
      default:
        return (
          <div>
            <h3>示例页面概览</h3>
            <p>这里包含了各种React开发中常用的示例和模式：</p>
            <ul>
              <li><strong>Immer示例</strong> - 不可变状态管理</li>
              <li><strong>HOC示例</strong> - 高阶组件模式</li>
              <li>更多示例正在开发中...</li>
            </ul>
          </div>
        );
    }
  };

  return (
    <>
      <div>
        <div style={{ marginBottom: '20px' }}>
          <Link to="/" style={{ color: '#007bff', textDecoration: 'none' }}>
            ← 返回首页
          </Link>
        </div>

        <h2>React 开发示例集合</h2>

        <div style={sectionStyle}>
          <h3>选择示例类型:</h3>
          <button
            style={activeSection === 'overview' ? activeButtonStyle : buttonStyle}
            onClick={() => setActiveSection('overview')}
          >
            概览
          </button>
          <button
            style={activeSection === 'immer' ? activeButtonStyle : buttonStyle}
            onClick={() => setActiveSection('immer')}
          >
            Immer 示例
          </button>
          <button
            style={activeSection === 'hocs' ? activeButtonStyle : buttonStyle}
            onClick={() => setActiveSection('hocs')}
          >
            HOC 示例
          </button>
        </div>

        <div style={{ padding: '20px', backgroundColor: '#fff', borderRadius: '5px', border: '1px solid #ddd' }}>
          {renderActiveSection()}
        </div>
      </div>
    </>
  );
};

export default Demos;