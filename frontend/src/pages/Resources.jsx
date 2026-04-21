import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { api } from '../api';
import { useGame } from '../context/GameContext';
import { Play, Github, Users, Star, ExternalLink, Tag, Filter, Bookmark, Search } from 'lucide-react';

const ytCategories = [
  { key: '', label: 'All' },
  { key: 'ros', label: 'ROS' },
  { key: 'slam', label: 'SLAM' },
  { key: 'ai_dl', label: 'AI & Deep Learning' },
  { key: 'cv', label: 'Computer Vision' },
  { key: 'aerial', label: 'Aerial' },
  { key: 'build', label: 'Build & Projects' },
];

const ghCategories = [
  { key: '', label: 'All' },
  { key: 'ros_middleware', label: 'ROS & Middleware' },
  { key: 'simulation', label: 'Simulation' },
  { key: 'slam_nav', label: 'SLAM & Navigation' },
  { key: 'manipulation', label: 'Manipulation' },
  { key: 'ai_learning', label: 'AI & Learning' },
  { key: 'aerial', label: 'Aerial' },
];

const ytColors = {
  ros: 'text-cyan-400 border-cyan-500/20 bg-cyan-500/5',
  slam: 'text-blue-400 border-blue-500/20 bg-blue-500/5',
  ai_dl: 'text-emerald-400 border-emerald-500/20 bg-emerald-500/5',
  cv: 'text-purple-400 border-purple-500/20 bg-purple-500/5',
  aerial: 'text-orange-400 border-orange-500/20 bg-orange-500/5',
  build: 'text-red-400 border-red-500/20 bg-red-500/5',
};

const ghColors = {
  ros_middleware: 'text-cyan-400 border-cyan-500/20 bg-cyan-500/5',
  simulation: 'text-blue-400 border-blue-500/20 bg-blue-500/5',
  slam_nav: 'text-purple-400 border-purple-500/20 bg-purple-500/5',
  manipulation: 'text-pink-400 border-pink-500/20 bg-pink-500/5',
  ai_learning: 'text-emerald-400 border-emerald-500/20 bg-emerald-500/5',
  aerial: 'text-orange-400 border-orange-500/20 bg-orange-500/5',
};

export default function Resources() {
  const [searchParams] = useSearchParams();
  const [channels, setChannels] = useState([]);
  const [projects, setProjects] = useState([]);
  const [ytFilter, setYtFilter] = useState('');
  const [ghFilter, setGhFilter] = useState('');
  const [activeTab, setActiveTab] = useState(searchParams.get('tab') === 'github' ? 'github' : 'youtube');
  const { visitChannel, visitProject } = useGame();
  const search = searchParams.get('search') || '';

  useEffect(() => {
    const tab = searchParams.get('tab');
    if (tab === 'youtube' || tab === 'github') {
      setActiveTab(tab);
    }
  }, [searchParams]);

  useEffect(() => {
    const params = new URLSearchParams();
    if (ytFilter) params.set('category', ytFilter);
    if (search) params.set('search', search);
    api.getChannels(params.toString() ? `?${params.toString()}` : '').then(setChannels);
  }, [ytFilter, search]);

  useEffect(() => {
    const params = new URLSearchParams();
    if (ghFilter) params.set('category', ghFilter);
    if (search) params.set('search', search);
    api.getProjects(params.toString() ? `?${params.toString()}` : '').then(setProjects);
  }, [ghFilter, search]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white mb-2">Resources</h1>
        <p className="text-gray-400">Curated YouTube channels and GitHub projects for robotics engineers.</p>
        {search && (
          <p className="text-xs text-accent-cyan mt-2">Filtered by search: "{search}"</p>
        )}
      </div>

      <div className="flex items-center gap-2 mb-6">
        <button
          onClick={() => setActiveTab('youtube')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all ${
            activeTab === 'youtube' ? 'bg-red-500/10 text-red-400 border border-red-500/20' : 'text-gray-400 hover:text-white'
          }`}
        >
          <Play className="w-4 h-4" />
          YouTube ({channels.length})
        </button>
        <button
          onClick={() => setActiveTab('github')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all ${
            activeTab === 'github' ? 'bg-white/10 text-white border border-white/20' : 'text-gray-400 hover:text-white'
          }`}
        >
          <Github className="w-4 h-4" />
          GitHub ({projects.length})
        </button>
      </div>

      {activeTab === 'youtube' && (
        <>
          <div className="flex items-center gap-2 flex-wrap mb-6">
            <Filter className="w-4 h-4 text-gray-500 mr-1" />
            {ytCategories.map((cat) => (
              <button
                key={cat.key}
                onClick={() => setYtFilter(cat.key)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-all ${
                  ytFilter === cat.key ? 'bg-red-500/10 border-red-500/40 text-red-300' : 'bg-dark-700/30 border-dark-600/30 text-gray-400 hover:text-white'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {channels.map((ch) => (
              <div key={ch.id} className="bg-dark-800 border border-dark-600/30 rounded-2xl p-6 card-hover hover:border-red-500/20">
                <div className="flex items-start justify-between mb-4">
                  <div className={`px-2 py-1 rounded-md text-xs font-medium border ${ytColors[ch.category] || ''}`}>
                    {ytCategories.find((c) => c.key === ch.category)?.label || ch.category}
                  </div>
                  <a href={ch.url} target="_blank" rel="noopener noreferrer" onClick={() => visitChannel(ch.id)} className="w-8 h-8 rounded-lg bg-dark-700 flex items-center justify-center text-gray-400 hover:text-red-400 hover:bg-red-500/10 transition-all">
                    <ExternalLink className="w-4 h-4" />
                  </a>
                </div>
                <h3 className="text-lg font-bold text-white mb-2">{ch.name}</h3>
                <p className="text-sm text-gray-400 mb-4 line-clamp-2">{ch.description}</p>
                <div className="flex items-center gap-4 mb-4 text-sm">
                  <span className="flex items-center gap-1 text-gray-300"><Users className="w-4 h-4 text-gray-500" />{ch.subscriber_count}</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {ch.featured_topics.map((topic) => (
                    <span key={topic} className="text-xs flex items-center gap-1 px-2 py-1 rounded-md bg-dark-700/50 text-gray-400 border border-dark-600/20">
                      <Tag className="w-3 h-3" />{topic}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {activeTab === 'github' && (
        <>
          <div className="flex items-center gap-2 flex-wrap mb-6">
            <Filter className="w-4 h-4 text-gray-500 mr-1" />
            {ghCategories.map((cat) => (
              <button
                key={cat.key}
                onClick={() => setGhFilter(cat.key)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-all ${
                  ghFilter === cat.key ? 'bg-white/10 border-white/30 text-white' : 'bg-dark-700/30 border-dark-600/30 text-gray-400 hover:text-white'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {projects.map((project) => (
              <div key={project.id} className="bg-dark-800 border border-dark-600/30 rounded-2xl p-6 card-hover hover:border-white/10">
                <div className="flex items-start justify-between mb-4">
                  <div className={`px-2 py-1 rounded-md text-xs font-medium border ${ghColors[project.category] || ''}`}>
                    {ghCategories.find((c) => c.key === project.category)?.label || project.category}
                  </div>
                  <a href={project.url} target="_blank" rel="noopener noreferrer" onClick={() => visitProject(project.id)} className="w-8 h-8 rounded-lg bg-dark-700 flex items-center justify-center text-gray-400 hover:text-white hover:bg-white/10 transition-all">
                    <ExternalLink className="w-4 h-4" />
                  </a>
                </div>
                <div className="flex items-center gap-2 mb-2">
                  <Github className="w-5 h-5 text-gray-500" />
                  <h3 className="text-lg font-bold text-white">{project.name}</h3>
                </div>
                <p className="text-sm text-gray-400 mb-4 line-clamp-3">{project.description}</p>
                <div className="flex items-center gap-4 mb-4 text-sm">
                  <span className="flex items-center gap-1 text-yellow-400"><Star className="w-4 h-4 fill-yellow-400" />{project.stars}</span>
                  {project.language && <span className="text-gray-500 text-xs">{project.language}</span>}
                </div>
                <div className="flex flex-wrap gap-2">
                  {project.tags.map((tag) => (
                    <span key={tag} className="text-xs flex items-center gap-1 px-2 py-1 rounded-md bg-dark-700/50 text-gray-400 border border-dark-600/20">
                      <Tag className="w-3 h-3" />{tag}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
