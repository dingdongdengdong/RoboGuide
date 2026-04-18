import { useState, useEffect } from 'react';
import { Play, Users, Tag, ExternalLink, Filter } from 'lucide-react';
import { api } from '../api';
import { useGame } from '../context/GameContext';

const categories = [
  { key: '', label: 'All' },
  { key: 'ros', label: 'ROS' },
  { key: 'slam', label: 'SLAM' },
  { key: 'ai_dl', label: 'AI & Deep Learning' },
  { key: 'cv', label: 'Computer Vision' },
  { key: 'aerial', label: 'Aerial' },
  { key: 'build', label: 'Build & Projects' },
];

const categoryColors = {
  ros: 'text-cyan-400 border-cyan-500/20 bg-cyan-500/5',
  slam: 'text-blue-400 border-blue-500/20 bg-blue-500/5',
  ai_dl: 'text-emerald-400 border-emerald-500/20 bg-emerald-500/5',
  cv: 'text-purple-400 border-purple-500/20 bg-purple-500/5',
  aerial: 'text-orange-400 border-orange-500/20 bg-orange-500/5',
  build: 'text-red-400 border-red-500/20 bg-red-500/5',
};

export default function YouTubeSection() {
  const [channels, setChannels] = useState([]);
  const [filter, setFilter] = useState('');
  const { visitChannel } = useGame();

  useEffect(() => {
    api.getChannels(filter).then(setChannels);
  }, [filter]);

  return (
    <section id="youtube" className="py-24 bg-dark-800/30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end md:justify-between mb-12 gap-6">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-dark-700/50 border border-dark-600/30 text-xs font-medium text-gray-400 mb-4">
              <Play className="w-3 h-3 text-red-400" />
              Video Learning
            </div>
            <h2 className="text-3xl sm:text-5xl font-bold mb-2">
              YouTube <span className="text-red-400">Channels</span>
            </h2>
            <p className="text-gray-400 max-w-lg">
              12 hand-picked channels across 6 categories. Filter by your interest and start learning.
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
                    ? 'bg-red-500/10 border-red-500/40 text-red-300'
                    : 'bg-dark-700/30 border-dark-600/30 text-gray-400 hover:text-white hover:border-dark-500'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {channels.map((ch) => (
            <div
              key={ch.id}
              className="group bg-dark-800 border border-dark-600/30 rounded-2xl p-6 card-hover hover:border-red-500/20"
            >
              <div className="flex items-start justify-between mb-4">
                <div className={`px-2 py-1 rounded-md text-xs font-medium border ${categoryColors[ch.category] || ''}`}>
                  {categories.find((c) => c.key === ch.category)?.label || ch.category}
                </div>
                <a
                  href={ch.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => visitChannel(ch.id)}
                  className="w-8 h-8 rounded-lg bg-dark-700 flex items-center justify-center text-gray-400 hover:text-red-400 hover:bg-red-500/10 transition-all"
                >
                  <ExternalLink className="w-4 h-4" />
                </a>
              </div>

              <h3 className="text-lg font-bold text-white mb-2 group-hover:text-red-300 transition-colors">
                {ch.name}
              </h3>
              <p className="text-sm text-gray-400 mb-4 line-clamp-2">{ch.description}</p>

              <div className="flex items-center gap-4 mb-4 text-sm">
                <span className="flex items-center gap-1 text-gray-300">
                  <Users className="w-4 h-4 text-gray-500" />
                  {ch.subscriber_count}
                </span>
              </div>

              <div className="flex flex-wrap gap-2">
                {ch.featured_topics.map((topic) => (
                  <span key={topic} className="text-xs flex items-center gap-1 px-2 py-1 rounded-md bg-dark-700/50 text-gray-400 border border-dark-600/20">
                    <Tag className="w-3 h-3" />
                    {topic}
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
