import React from 'react';
import ReactDOM from 'react-dom/client';
import '@fontsource-variable/inter';
import App from './App';
import ErrorBoundary from './components/ErrorBoundary';
import { docChuyenDong, datChuyenDong } from './utils/chuyenDong';
import './index.css';
import './data/kho/congThuc.css';
import './data/kho/lop11.css';
import './data/kho/phoIRMS.css';
import './data/kho/hinhMinhHoa.css';
import './data/kho/kiHieuNT.css';
import './data/kho/lop12.css';
import './components/games/hocTab11.css';
import './data/danhPhap/danhPhap.css';
import './data/kho/lyThuyet.css';
import './data/kho/chuyenDong.css';

datChuyenDong(docChuyenDong());

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <ErrorBoundary isGlobal label="hệ thống ChemGames Hub">
      <App />
    </ErrorBoundary>
  </React.StrictMode>
);
