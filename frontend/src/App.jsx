import { Routes, Route } from 'react-router-dom';
import { useGame } from './context/GameContext';
import Layout from './components/Layout';
import LoadingScreen from './components/LoadingScreen';
import Dashboard from './pages/Dashboard';
import ProblemSet from './pages/ProblemSet';
import ProblemDetail from './pages/ProblemDetail';
import StudyPlans from './pages/StudyPlans';
import Resources from './pages/Resources';
import Community from './pages/Community';
import LeaderboardPage from './pages/LeaderboardPage';
import Avatars from './pages/Avatars';
import SkillTreePage from './pages/SkillTreePage';
import Profile from './pages/Profile';
import PublicPortfolio from './pages/PublicPortfolio';
import RentPage from './pages/RentPage';
import RepairPage from './pages/RepairPage';
import CheckoutPage from './pages/CheckoutPage';
import RepairStatusPage from './pages/RepairStatusPage';
import PartsCatalog from './pages/PartsCatalog';
import Cart from './pages/Cart';
import Checkout from './pages/Checkout';
import RepairIntake from './pages/RepairIntake';
import RepairStatus from './pages/RepairStatus';
import CustomerServices from './pages/CustomerServices';
import AdminDashboard from './pages/AdminDashboard';

function App() {
  const { loading } = useGame();

  if (loading) {
    return <LoadingScreen />;
  }

  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Dashboard />} />
        <Route path="/problems" element={<ProblemSet />} />
        <Route path="/problems/:slug" element={<ProblemDetail />} />
        <Route path="/study-plans" element={<StudyPlans />} />
        <Route path="/resources" element={<Resources />} />
        <Route path="/community" element={<Community />} />
        <Route path="/leaderboard" element={<LeaderboardPage />} />
        <Route path="/avatars" element={<Avatars />} />
        <Route path="/skill-tree/:roleSlug" element={<SkillTreePage />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/u/:username" element={<PublicPortfolio />} />
        <Route path="/rent" element={<RentPage />} />
        <Route path="/repair" element={<RepairPage />} />
      </Route>
    </Routes>
  );
}

export default App;
