import Login from './pages/Login';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Regsiter from './pages/Regsiter';
import Home from './pages/Home';
import Start from './components/Start';
import { GoogleOAuthProvider } from '@react-oauth/google';

function App() {
  return (
    <div className="bg-[#F8F4EA]">
      <Router>
        <GoogleOAuthProvider clientId={process.env.REACT_APP_GOOGLE_CLIENT_ID}>
          <Routes>
            <Route exact path="/login" element={<Login />} />
            <Route exact path="/register" element={<Regsiter />} />
            <Route exact path="/chats" element={<Home />} />
            <Route exact path="/" element={<Start />} />
          </Routes>
        </GoogleOAuthProvider>
      </Router>
    </div>
  );
}

export default App;

