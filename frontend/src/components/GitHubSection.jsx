import { useState, useEffect } from 'react';
import { Github, Star, GitFork, ExternalLink, Tag, Filter } from 'lucide-react';
import { api } from '../api';
import { useGame } from '../context/GameContext';

const categories = [
  { key: '', label: 'All' },
  { key: 'ros_middleware', label: 'ROS & Middleware' },
  { key: 'simulation', label: 'Simulation' },
  { key: 'slam_nav', label: 'SLAM & Navigation' },
  { key: 'manipulation', label: 'Manipulation' },
  { key: 'ai_learning', label: 'AI & Learning' },
  { key: 'aerial', label: 'Aerial' },
];

const categoryColors = {
  ros_middleware: 'text-cyan-400 border-cyan-500/20 bg-cyan-500/5',
  simulation: 'text-blue-400 border-blue-500/20 bg-blue-500/5',
  slam_nav: 'text-purple-400 border-purple-500/20 bg-purple-500/5',
  manipulation: 'text-pink-400 border-pink-500/20 bg-pink-500/5',
  ai_learning: 'text-emerald-400 border-emerald-500/20 bg-emerald-500/5',
  aerial: 'text-orange-400 border-orange-500/20 bg-orange-500/5',
};

export default function GitHubSection() {
  const [projects, setProjects] = useState([]);
  const [filter, setFilter] = useState('');
  const { visitProject } = useGame();

  useEffect(() => {
    api.getProjects(filter).then(setProjects);
  }, [filter]);

  return (
    <section id="github" className="py-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end md:justify-between mb-12 gap-6">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-dark-700/50 border border-dark-600/30 text-xs font-medium text-gray-400 mb-4">
              <Github className="w-3 h-3 text-gray-300" />
              Open Source
            </div>
            <h2 className="text-3xl sm:text-5xl font-bold mb-2">
              GitHub <span className="text-gray-200">Projects</span>
            </h2>
            <p className="text-gray-400 max-w-lg">
              13 essential repositories across 6 categories. The building blocks of modern robotics software.
            </p>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <Filter className="w-4 h-4 text-gray-500 mr-1" />
            {categories.map((cat) => (
              <button
                key={cat.key}
                onClick={() => setFilter(cat.key)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-all ${
                  filter === cat.key
                    ? 'bg-white/10 border-white/30 text-white'
                    : 'bg-dark-700/30 border-dark-600/30 text-gray-400 hover:text-white hover:border-dark-500'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {projects.map((project) => (
            <div
              key={project.id}
              className="group bg-dark-800 border border-dark-600/30 rounded-2xl p-6 card-hover hover:border-white/10"
            >
              <div className="flex items-start justify-between mb-4">
                <div className={`px-2 py-1 rounded-md text-xs font-medium border ${categoryColors[project.category] || ''}`}>
                  {categories.find((c) => c.key === project.category)?.label || project.category}
                </div>
                <a
                  href={project.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => visitProject(project.id)}
                  className="w-8 h-8 rounded-lg bg-dark-700 flex items-center justify-center text-gray-400 hover:text-white hover:bg-white/10 transition-all"
                >
                  <ExternalLink className="w-4 h-4" />
                </a>
              </div>

              <div className="flex items-center gap-2 mb-2">
                <Github className="w-5 h-5 text-gray-500" />
                <h3 className="text-lg font-bold text-white group-hover:text-gray-200 transition-colors">
                  {project.name}
                </h3>
              </div>

              <p className="text-sm text-gray-400 mb-4 line-clamp-3 leading-relaxed">{project.description}</p>

              <div className="flex items-center gap-4 mb-4 text-sm">
                <span className="flex items-center gap-1 text-yellow-400">
                  <Star className="w-4 h-4 fill-yellow-400" />
                  {project.stars}
                </span>
                {project.language && (
                  <span className="text-gray-500 text-xs">{project.language}</span>
                )}
              </div>

              <div className="flex flex-wrap gap-2">
                {project.tags.map((tag) => (
                  <span key={tag} className="text-xs flex items-center gap-1 px-2 py-1 rounded-md bg-dark-700/50 text-gray-400 border border-dark-600/20">
                    <Tag className="w-3 h-3" />
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
