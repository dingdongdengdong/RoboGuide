import { useEffect, useState } from 'react';
import { Play, Github, Cpu, ChevronDown, Users, Star, BookOpen, Target } from 'lucide-react';
import { useGame } from '../context/GameContext';

function AnimatedCounter({ end, suffix = '' }) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    let start = 0;
    const duration = 1500;
    const increment = end / (duration / 16);
    const timer = setInterval(() => {
      start += increment;
      if (start >= end) {
        setCount(end);
        clearInterval(timer);
      } else {
        setCount(Math.floor(start));
      }
    }, 16);
    return () => clearInterval(timer);
  }, [end]);
  return <span>{count}{suffix}</span>;
}

export default function Hero() {
  const { stats } = useGame();

  const quickStats = [
    { icon: Play, label: 'Channels', value: stats?.total_channels ?? 12, color: 'text-red-400' },
    { icon: Star, label: 'Projects', value: stats?.total_projects ?? 13, color: 'text-yellow-400' },
    { icon: Target, label: 'Quests', value: stats?.total_quests ?? 6, color: 'text-accent-purple' },
    { icon: Users, label: 'Active Users', value: stats?.active_users ?? 1, color: 'text-accent-cyan' },
  ];

  return (
    <section id="hero" className="relative min-h-screen flex items-center justify-center overflow-hidden pt-16">
      {/* Background grid */}
      <div className="absolute inset-0 opacity-10"
        style={{
          backgroundImage: 'linear-gradient(rgba(0,240,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(0,240,255,0.1) 1px, transparent 1px)',
          backgroundSize: '60px 60px',
        }}
      />
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-dark-900/50 to-dark-900" />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-dark-700/50 border border-dark-600/50 mb-8">
          <Cpu className="w-4 h-4 text-accent-cyan animate-pulse" />
          <span className="text-sm text-gray-300">Your Robotics Career Starts Here</span>
        </div>

        <h1 className="text-5xl sm:text-7xl lg:text-8xl font-extrabold tracking-tight mb-6">
          <span className="gradient-text">RoboGuide</span>
        </h1>

        <p className="text-lg sm:text-xl text-gray-400 max-w-2xl mx-auto mb-10 leading-relaxed">
          The ultimate gamified roadmap for robotics software engineers.
          Discover curated YouTube playlists, essential GitHub projects, and
          role-based learning paths with XP, badges, and quests.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-16">
          <a
            href="#roles"
            className="group flex items-center gap-2 px-8 py-4 bg-accent-cyan text-dark-900 font-bold rounded-xl hover:bg-cyan-300 transition-all hover:scale-105 glow-cyan"
          >
            <Target className="w-5 h-5" />
            Choose Your Path
          </a>
          <a
            href="#youtube"
            className="flex items-center gap-2 px-8 py-4 bg-dark-700 border border-dark-600 text-white font-bold rounded-xl hover:bg-dark-600 transition-all hover:scale-105"
          >
            <Play className="w-5 h-5 text-red-400" />
            Explore Channels
          </a>
          <a
            href="#github"
            className="flex items-center gap-2 px-8 py-4 bg-dark-700 border border-dark-600 text-white font-bold rounded-xl hover:bg-dark-600 transition-all hover:scale-105"
          >
            <Github className="w-5 h-5 text-gray-300" />
            Browse Projects
          </a>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-3xl mx-auto">
          {quickStats.map((stat) => (
            <div key={stat.label} className="bg-dark-800/50 border border-dark-600/30 rounded-xl p-4 card-hover">
              <stat.icon className={`w-6 h-6 ${stat.color} mx-auto mb-2`} />
              <div className="text-2xl font-bold text-white">
                <AnimatedCounter end={stat.value} />
              </div>
              <div className="text-xs text-gray-500 uppercase tracking-wider">{stat.label}</div>
            </div>
          ))}
        </div>
      </div>

      <a
        href="#roles"
        className="absolute bottom-8 left-1/2 -translate-x-1/2 text-gray-500 hover:text-white animate-bounce"
      >
        <ChevronDown className="w-8 h-8" />
      </a>
    </section>
  );
}
