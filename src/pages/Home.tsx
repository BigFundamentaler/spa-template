import { useState } from "react";
import { Link } from "react-router-dom";

const Home: React.FC = () => {
  const [data, setData] = useState({ name: "hi" });

  return (
    <>
      <div>spa-template--</div>
      <h1 className="text-3xl font-bold underline">Hello world!</h1>
      <button onClick={() => setData({ name: "hi" })}>ChangeName</button>
      <div>name:{data.name}</div>

      <div style={{ marginTop: '20px' }}>
        <Link to="/demos" style={{ color: 'blue', textDecoration: 'underline' }}>
          Go to Demos Page
        </Link>
      </div>
    </>
  );
};

export default Home;