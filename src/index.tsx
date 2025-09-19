import "./wdyr"; // 必须在React导入之前
import { createRoot } from "react-dom/client";
import "./index.css";
import { useState } from "react";
// import {BrowserRouter} from 'react-router-dom';

const App = () => {
  const [data, setData] = useState({ name: "hi" });
  console.log('APP-render~~~~~~')
  return (
    <>
      <div>spa-template--</div>
      <h1 className="text-3xl font-bold underline">Hello world!</h1>
      <button onClick={() => setData({ name: "hi" })}>ChangeName</button>
      <div>name:{data.name}</div>
    </>
  );
};
App.whyDidYouRender = true;
const container = document.getElementById("root");
if (!container) throw new Error("Failed to find the root element");
const root = createRoot(container);
root.render(<App />);
