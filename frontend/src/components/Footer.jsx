import { Bot, Heart, Github, Youtube, MessageSquare } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="border-t border-dark-600/20 bg-dark-900 py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-2">
            <Bot className="w-6 h-6 text-accent-cyan" />
            <span className="text-lg font-bold">
              Robo<span className="text-accent-cyan">Guide</span>
            </span>
          </div>

          <div className="flex items-center gap-6 text-sm text-gray-500">
            <Link to="/problems" className="hover:text-white transition-colors">Problems</Link>
            <Link to="/study-plans" className="hover:text-white transition-colors">Study Plans</Link>
            <Link to="/resources" className="hover:text-white transition-colors">Resources</Link>
            <Link to="/community" className="hover:text-white transition-colors">Community</Link>
            <Link to="/leaderboard" className="hover:text-white transition-colors">Leaderboard</Link>
          </div>

          <div className="flex items-center gap-4">
            <Link to="/resources" className="text-gray-500 hover:text-red-400 transition-colors">
              <Youtube className="w-5 h-5" />
            </Link>
            <Link to="/resources" className="text-gray-500 hover:text-white transition-colors">
              <Github className="w-5 h-5" />
            </Link>
            <Link to="/community" className="text-gray-500 hover:text-accent-cyan transition-colors">
              <MessageSquare className="w-5 h-5" />
            </Link>
          </div>
        </div>

        <div className="mt-8 pt-8 border-t border-dark-600/10 text-center text-xs text-gray-600">
          <p>
            RoboGuide &copy; {new Date().getFullYear()} — Built with <Heart className="w-3 h-3 inline text-red-400" /> for robotics learners.
          </p>
        </div>
      </div>
    </footer>
  );
}
