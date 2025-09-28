import "./wdyr"; // 必须在React导入之前
import { createRoot } from "react-dom/client";
import "./index.css";
import { BrowserRouter } from 'react-router-dom';
import AppRouter from './router';
import Layout from './components/Layout';

const App = () => {
  console.log('APP-render~~~~~~');

  return (
    <BrowserRouter>
      <Layout>
        <AppRouter />
      </Layout>
    </BrowserRouter>
  );
};

App.whyDidYouRender = true;

const container = document.getElementById("root");
if (!container) throw new Error("Failed to find the root element");
const root = createRoot(container);
root.render(<App />);
