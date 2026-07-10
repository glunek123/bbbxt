import { Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './auth/AuthContext';
import TopNav from './components/TopNav';
import ProtectedRoute from './components/ProtectedRoute';
import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import NotifyingPage from './pages/NotifyingPage';
import PaymentPage from './pages/PaymentPage';
import ChatEntryPage from './pages/ChatEntryPage';
import ChatPage from './pages/ChatPage';
import ProfilePage from './pages/ProfilePage';
import NotificationsPage from './pages/NotificationsPage';

/**
 * 应用路由：
 *   '/'        -> 首页（提交地区）
 *   '/notify'  -> 通知页（通知律师 + 进度）
 *   '/chat-entry' -> 聊天室缓冲页
 *   '/chat'    -> 聊天室
 */
export default function App() {
  return (
    <AuthProvider>
      <TopNav />
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route element={<ProtectedRoute />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/notify" element={<NotifyingPage />} />
          <Route path="/payment" element={<PaymentPage />} />
          <Route path="/chat-entry" element={<ChatEntryPage />} />
          <Route path="/chat" element={<ChatPage />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/notifications" element={<NotificationsPage />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AuthProvider>
  );
}
