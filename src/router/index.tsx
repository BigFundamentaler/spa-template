import { Routes, Route } from 'react-router-dom';
import Home from '../pages/Home';
import Demos from '../pages/demos';

const AppRouter: React.FC = () => {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/demos" element={<Demos />} />
    </Routes>
  );
};

export default AppRouter;