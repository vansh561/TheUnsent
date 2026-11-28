import { Link, Route, Routes } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import { Page } from './components/ui';
import Landing from './pages/Landing';
import Login from './pages/Login';
import Register from './pages/Register';
import Explore from './pages/Explore';
import IdeaDetail from './pages/IdeaDetail';
import ProtectedRoute from './components/ProtectedRoute';
import Dashboard from './pages/Dashboard';
import SubmitIdea from './pages/SubmitIdea';
import Vault from './pages/Vault';
import Profile from './pages/Profile';
import IdeaInsights from './pages/IdeaInsights';
import Collaborations from './pages/Collaborations';
import Projects from './pages/Projects';
import Project from './pages/Project';

const guard = (el) => <ProtectedRoute>{el}</ProtectedRoute>;

const NotFound = () => (
  <Page className="text-center"><h1 className="text-5xl">Page not found</h1><Link to="/" className="btn-primary mt-6">Go home</Link></Page>
);

export default function App() {
  return (
    <>
      <Navbar />
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/explore" element={<Explore />} />
        <Route path="/ideas/:id" element={<IdeaDetail />} />
        <Route path="/ideas/:id/insights" element={<IdeaInsights />} />
        <Route path="/dashboard" element={guard(<Dashboard />)} />
        <Route path="/submit" element={guard(<SubmitIdea />)} />
        <Route path="/ideas/:id/edit" element={guard(<SubmitIdea />)} />
        <Route path="/vault" element={guard(<Vault />)} />
        <Route path="/profile" element={guard(<Profile />)} />
        <Route path="/collaborations" element={guard(<Collaborations />)} />
        <Route path="/projects" element={guard(<Projects />)} />
        <Route path="/projects/:id" element={guard(<Project />)} />
        <Route path="*" element={<NotFound />} />
      </Routes>
      <Footer />
    </>
  );
}
