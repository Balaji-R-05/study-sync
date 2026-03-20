import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import PrivateRoute from './components/ui/PrivateRoute';
import AppLayout from './components/layout/AppLayout';

// Pages
import Dashboard from './pages/Dashboard';
import Login from './pages/Login';
import Register from './pages/Register';
import Exams from './pages/Exams';
import ExamDetail from './pages/ExamDetail';
import Schedule from './pages/Schedule';
import Resources from './pages/Resources';
import Progress from './pages/Progress';
import CheckIn from './pages/CheckIn';
import Placement from './pages/Placement';

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          {/* Public Routes */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Private Routes */}
          <Route element={<PrivateRoute />}>
            <Route path="/" element={<AppLayout />}>
              <Route index element={<Dashboard />} />
              <Route path="exams" element={<Exams />} />
              <Route path="exams/:id" element={<ExamDetail />} />
              <Route path="schedule" element={<Schedule />} />
              <Route path="resources" element={<Resources />} />
              <Route path="progress" element={<Progress />} />
              <Route path="checkin" element={<CheckIn />} />
              <Route path="placement" element={<Placement />} />
            </Route>
          </Route>

          {/* Catch-all */}
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;
