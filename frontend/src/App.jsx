import { Navigate, Route, Routes } from 'react-router-dom';
import Navbar from './components/Navbar.jsx';
import AuthForm from './components/AuthForm.jsx';
import Home from './pages/Home.jsx';
import Price from './pages/Price.jsx';
import Admin from './pages/Admin.jsx';
import Questions from './pages/Questions.jsx';
import Grade from './pages/Grade.jsx';
import Rated from './pages/Rated.jsx';
import Average from './pages/Average.jsx';
import BillingReturn from './pages/BillingReturn.jsx';
import ThankYou from './pages/thankyou.jsx';
import { useAuth } from './context/AuthContext.jsx';

function RequireAdmin({ children }) {
  const { user } = useAuth();
  if (user?.role !== 'admin') return <Navigate to="/login" replace />;
  return children;
}

export default function App() {
  return (
    <>
      <Navbar />
      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/register" element={<AuthForm mode="register" />} />
          <Route path="/login" element={<AuthForm mode="login" />} />
          <Route path="/price" element={<Price />} />
          <Route path="/questions/:page" element={<Questions />} />
          <Route path="/grade" element={<Grade />} />
          <Route path="/rated" element={<Rated />} />
          <Route path="/average" element={<Average />} />
          <Route path="/billing/return" element={<BillingReturn />} />
          <Route path="/thankyou" element={<ThankYou />} />
          <Route
            path="/admin"
            element={
              <RequireAdmin>
                <Admin />
              </RequireAdmin>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </>
  );
}
