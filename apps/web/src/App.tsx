import { lazy, Suspense } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Toaster } from 'sonner';
import Navbar from './components/layout/Navbar';
import Footer from './components/layout/Footer';
import ProtectedRoute from './components/layout/ProtectedRoute';
import AdminRoute from './components/layout/AdminRoute';
import LoadingScreen from './components/ui/LoadingScreen';
import FloatingBuddy from './components/three/FloatingBuddy';
import Home from './pages/Home';

const Courses = lazy(() => import('./pages/Courses'));
const CourseDetail = lazy(() => import('./pages/CourseDetail'));
const LessonPage = lazy(() => import('./pages/Lesson'));
const TypingPage = lazy(() => import('./pages/Typing'));
const Dashboard = lazy(() => import('./pages/Dashboard'));
const Achievements = lazy(() => import('./pages/Achievements'));
const LeaderboardPage = lazy(() => import('./pages/Leaderboard'));
const About = lazy(() => import('./pages/About'));
const Contact = lazy(() => import('./pages/Contact'));
const Faq = lazy(() => import('./pages/Faq'));
const Privacy = lazy(() => import('./pages/Privacy'));
const Terms = lazy(() => import('./pages/Terms'));
const Login = lazy(() => import('./pages/Login'));
const Register = lazy(() => import('./pages/Register'));
const ForgotPassword = lazy(() => import('./pages/ForgotPassword'));
const ResetPassword = lazy(() => import('./pages/ResetPassword'));
const VerifyEmail = lazy(() => import('./pages/VerifyEmail'));
const Admin = lazy(() => import('./pages/admin/AdminLayout'));
const AdminDashboard = lazy(() => import('./pages/admin/AdminDashboard'));
const AdminStudents = lazy(() => import('./pages/admin/AdminStudents'));
const AdminCourses = lazy(() => import('./pages/admin/AdminCourses'));
const AdminBadges = lazy(() => import('./pages/admin/AdminBadges'));
const AdminAnalytics = lazy(() => import('./pages/admin/AdminAnalytics'));

const EASE = [0.22, 1, 0.36, 1] as const;

/** Siliq sahifa o'tishi: yumshoq fade + biroz ko'tarilish. */
function PageShell({ children }: { children: React.ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{ duration: 0.35, ease: EASE }}
    >
      {children}
    </motion.div>
  );
}

export default function App() {
  const location = useLocation();
  return (
    <div className="min-h-screen bg-aurora flex flex-col">
      <Navbar />
      <FloatingBuddy />
      <div className="flex-1">
        <AnimatePresence mode="wait">
          <Suspense fallback={<LoadingScreen label="Sahifa yuklanmoqda..." />}>
            <PageShell>
            <Routes location={location} key={location.pathname}>
              <Route path="/" element={<Home />} />
              <Route path="/courses" element={<Courses />} />
              <Route path="/courses/:slug" element={<CourseDetail />} />
              <Route path="/lessons/:id" element={<LessonPage />} />
              <Route path="/typing" element={<TypingPage />} />
              <Route path="/achievements" element={<Achievements />} />
              <Route path="/leaderboard" element={<LeaderboardPage />} />
              <Route path="/about" element={<About />} />
              <Route path="/contact" element={<Contact />} />
              <Route path="/faq" element={<Faq />} />
              <Route path="/privacy" element={<Privacy />} />
              <Route path="/terms" element={<Terms />} />

              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/forgot-password" element={<ForgotPassword />} />
              <Route path="/reset-password" element={<ResetPassword />} />
              <Route path="/verify-email" element={<VerifyEmail />} />

              <Route
                path="/dashboard"
                element={
                  <ProtectedRoute>
                    <Dashboard />
                  </ProtectedRoute>
                }
              />

              <Route path="/admin" element={<AdminRoute><Admin /></AdminRoute>}>
                <Route index element={<AdminDashboard />} />
                <Route path="students" element={<AdminStudents />} />
                <Route path="courses" element={<AdminCourses />} />
                <Route path="badges" element={<AdminBadges />} />
                <Route path="analytics" element={<AdminAnalytics />} />
              </Route>
            </Routes>
            </PageShell>
          </Suspense>
        </AnimatePresence>
      </div>
      <Footer />
      <Toaster
        position="top-center"
        toastOptions={{
          style: {
            background: 'rgba(17, 26, 48, 0.95)',
            border: '1px solid rgba(148,163,184,0.2)',
            color: '#fff',
            backdropFilter: 'blur(12px)',
          },
        }}
      />
    </div>
  );
}
