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
import RepairPage from './pages/RepairPage';\n\nimport PartsCatalog from './pages/PartsCatalog';\nimport Cart from './pages/Cart';\nimport Checkout from './pages/Checkout';\nimport RepairIntake from './pages/RepairIntake';\nimport RepairStatus from './pages/RepairStatus';\n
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
