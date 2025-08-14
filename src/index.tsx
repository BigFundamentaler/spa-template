import { createRoot } from 'react-dom/client';
import "./index.css"
// import {BrowserRouter} from 'react-router-dom';

const App = () => (
    <>
        <div>spa-template--</div>
        <h1 className="text-3xl font-bold underline">
            Hello world!
        </h1>
    </>
)

const container = document.getElementById('root');
if(!container) throw new Error('Failed to find the root element');
const root = createRoot(container);
root.render(<App />);      

