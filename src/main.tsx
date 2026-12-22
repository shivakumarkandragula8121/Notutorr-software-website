import {createRoot} from 'react-dom/client';
import RootApp from './RootApp.tsx';
import './index.css';
import { initMobileNative } from './utils/mobileNative';

initMobileNative();

createRoot(document.getElementById('root')!).render(<RootApp />);
