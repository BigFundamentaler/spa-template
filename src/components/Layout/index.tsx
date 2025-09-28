import { Link, useLocation } from 'react-router-dom';
import { ReactNode } from 'react';

interface LayoutProps {
  children: ReactNode;
}

const Layout: React.FC<LayoutProps> = ({ children }) => {
  const location = useLocation();

  const navStyle = {
    padding: '10px',
    backgroundColor: '#f5f5f5',
    borderBottom: '1px solid #ddd',
    marginBottom: '20px'
  };

  const linkStyle = {
    marginRight: '20px',
    textDecoration: 'none',
    color: '#007bff'
  };

  const activeLinkStyle = {
    ...linkStyle,
    fontWeight: 'bold',
    color: '#0056b3'
  };

  return (
    <>
      <nav style={navStyle}>
        <Link
          to="/"
          style={location.pathname === '/' ? activeLinkStyle : linkStyle}
        >
          首页
        </Link>
        <Link
          to="/demos"
          style={location.pathname === '/demos' ? activeLinkStyle : linkStyle}
        >
          示例页面
        </Link>
      </nav>
      <div style={{ padding: '0 20px' }}>
        {children}
      </div>
    </>
  );
};

export default Layout;