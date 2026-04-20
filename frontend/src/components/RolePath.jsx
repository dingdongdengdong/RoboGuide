import { useState, useEffect } from 'react';
import { Code, Eye, Brain, Cpu, Box, Wrench, ChevronRight, Check, Zap, Star, BookOpen, TreePine, Briefcase, DollarSign } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useGame } from '../context/GameContext';
import { api } from '../api';

const iconMap = {
  code: Code,
  eye: Eye,
  brain: Brain,
  cpu: Cpu,
  box: Box,
  wrench: Wrench,
};

const colorMap = {
  cyan: 'border-cyan-500/30 hover:border-cyan-400 text-cyan-400 bg-cyan-500/5',
  purple: 'border-purple-500/30 hover:border-purple-400 text-purple-400 bg-purple-500/5',
  emerald: 'border-emerald-500/30 hover:border-emerald-400 text-emerald-400 bg-emerald-500/5',
  orange: 'border-orange-500/30 hover:border-orange-400 text-orange-400 bg-orange-500/5',
  blue: 'border-blue-500/30 hover:border-blue-400 text-blue-400 bg-blue-500/5',
  red: 'border-red-500/30 hover:border-red-400 text-red-400 bg-red-500/5',
};

const difficultyStars = {
  beginner: 1,
  intermediate: 2,
  advanced: 3,
};

export default function RolePathSection() {
  const { profile, selectRole } = useGame();
  const [roles, setRoles] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getRoles().then((data) => {
      setRoles(data);
      setLoading(false);
    });
  }, []);

  const handleSelect = async (roleId) => {
    await selectRole(roleId);
  };

  if (loading) {
    return (
      <section id="roles" className="py-24 relative">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <div className="text-gray-400">Loading paths...</div>
        </div>
      </section>
    );
  }

  return (
    <section id="roles" className="py-24 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-dark-700/50 border border-dark-600/30 text-xs font-medium text-gray-400 mb-4">
            <Zap className="w-3 h-3 text-accent-gold" />
            Career Paths
          </div>
          <h2 className="text-3xl sm:text-5xl font-bold mb-4">
            Choose Your <span className="gradient-text">Path</span>
          </h2>
          <p className="text-gray-400 max-w-xl mx-auto">
            Select a robotics specialization to unlock personalized skill trees, quests,
            and track your progress toward real job roles.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {roles.map((role) => {
            const Icon = iconMap[role.icon] || Code;
            const isSelected = profile?.selected_role?.id === role.id;
            return (
              <div
                key={role.id}
                className={`relative rounded-2xl border p-6 transition-all duration-300 ${
                  isSelected
                    ? 'border-accent-cyan bg-accent-cyan/5 shadow-lg shadow-accent-cyan/10'
                    : colorMap[role.color] || colorMap.cyan
                }`}
              >
                {isSelected && (
                  <div className="absolute top-4 right-4 w-6 h-6 rounded-full bg-accent-cyan flex items-center justify-center">
                    <Check className="w-4 h-4 text-dark-900" />
                  </div>
                )}
                <div className="flex items-center gap-3 mb-4">
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center bg-dark-800 border border-dark-600/30`}>
                    <Icon className={`w-6 h-6 ${isSelected ? 'text-accent-cyan' : ''}`} />
                  </div>
                  <div>
                    <h3 className="font-bold text-white text-sm leading-tight">{role.name}</h3>
                    <div className="flex items-center gap-1 mt-1">
                      {Array.from({ length: difficultyStars[role.difficulty] || 1 }).map((_, i) => (
                        <Star key={i} className="w-3 h-3 fill-accent-gold text-accent-gold" />
                      ))}
                      <span className="text-xs text-gray-500 ml-1 capitalize">{role.difficulty}</span>
                    </div>
                  </div>
                </div>

                {/* Job Titles & Salary */}
                {role.job_titles?.length > 0 && (
                  <div className="mb-3">
                    <div className="flex flex-wrap gap-1.5">
                      {role.job_titles.slice(0, 2).map((title, i) => (
                        <span key={i} className="text-[10px] px-1.5 py-0.5 rounded-md bg-dark-800 border border-dark-600/30 text-gray-400 flex items-center gap-1">
                          <Briefcase className="w-2.5 h-2.5" />
                          {title}
                        </span>
                      ))}
                      {role.salary_range && (
                        <span className="text-[10px] px-1.5 py-0.5 rounded-md bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center gap-1">
                          <DollarSign className="w-2.5 h-2.5" />
                          {role.salary_range}
                        </span>
                      )}
                    </div>
                  </div>
                )}

                <p className="text-sm text-gray-400 mb-4 leading-relaxed">{role.description}</p>
                <div className="flex flex-wrap gap-2 mb-4">
                  {(role.skills || []).slice(0, 5).map((skill) => (
                    <span key={skill} className="text-xs px-2 py-1 rounded-md bg-dark-800 border border-dark-600/30 text-gray-300">
                      {skill}
                    </span>
                  ))}
                </div>
                <div className="flex items-center justify-between pt-4 border-t border-dark-600/20">
                  <button
                    onClick={() => handleSelect(role.id)}
                    className={`text-xs font-medium flex items-center gap-1 transition-colors ${
                      isSelected ? 'text-accent-cyan' : 'text-gray-400 hover:text-white'
                    }`}
                  >
                    {isSelected ? 'Selected' : 'Select Path'}
                    <ChevronRight className="w-3 h-3" />
                  </button>
                  {isSelected && role.slug && (
                    <Link
                      to={`/skill-tree/${role.slug}`}
                      className="text-xs font-medium text-purple-400 flex items-center gap-1 hover:text-purple-300"
                    >
                      <TreePine className="w-3 h-3" />
                      Skill Tree
                    </Link>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
