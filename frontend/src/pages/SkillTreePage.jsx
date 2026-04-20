import { useState, useEffect, useCallback, useRef, useLayoutEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useGame } from '../context/GameContext';
import { api } from '../api';
import { TreePine, Lock, CheckCircle2, Circle, Play, Trophy, ExternalLink } from 'lucide-react';

const NODE_COLORS = {
  root: { bg: 'bg-emerald-500/20', border: 'border-emerald-500', text: 'text-emerald-400', dot: 'bg-emerald-500', line: '#10b981' },
  skill: { bg: 'bg-accent-cyan/20', border: 'border-accent-cyan', text: 'text-accent-cyan', dot: 'bg-accent-cyan', line: '#22d3ee' },
  micro_topic: { bg: 'bg-blue-500/20', border: 'border-blue-500', text: 'text-blue-400', dot: 'bg-blue-500', line: '#3b82f6' },
  quest_gate: { bg: 'bg-purple-500/20', border: 'border-purple-500', text: 'text-purple-400', dot: 'bg-purple-500', line: '#a855f7' },
  project: { bg: 'bg-orange-500/20', border: 'border-orange-500', text: 'text-orange-400', dot: 'bg-orange-500', line: '#f97316' },
};

const STATUS_ICONS = {
  completed: <CheckCircle2 className="w-4 h-4 text-emerald-400" />,
  available: <Play className="w-4 h-4 text-accent-cyan" />,
  locked: <Lock className="w-4 h-4 text-gray-500" />,
};

function SkillNodeCard({ node, onComplete, cardRef }) {
  const status = node.user_status?.status || 'locked';
  const colors = NODE_COLORS[node.node_type] || NODE_COLORS.skill;
  const isCompleted = status === 'completed';
  const isAvailable = status === 'available';

  const handleComplete = async () => {
    if (!isAvailable) return;
    try {
      const res = await api.completeSkillNode(node.id);
      onComplete?.(res);
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div
      ref={cardRef}
      data-node-id={node.id}
      className={`relative rounded-xl border p-4 w-56 transition-all z-10 ${
        isCompleted ? 'border-emerald-500/40 bg-emerald-500/5' :
        isAvailable ? `${colors.border} ${colors.bg}` :
        'border-dark-700 bg-dark-800/50 opacity-60'
      }`}
    >
      <div className="flex items-start justify-between mb-2">
        <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${colors.bg}`}>
          {STATUS_ICONS[status] || <Circle className="w-4 h-4 text-gray-500" />}
        </div>
        {node.xp_reward > 0 && (
          <span className="text-xs font-medium text-accent-gold">+{node.xp_reward} XP</span>
        )}
      </div>
      <h3 className={`text-sm font-bold mb-1 ${isCompleted ? 'text-emerald-400' : isAvailable ? 'text-white' : 'text-gray-400'}`}>
        {node.name}
      </h3>
      <p className="text-xs text-gray-400 line-clamp-2 mb-3">{node.description}</p>

      {node.linked_resources && (
        <div className="flex flex-wrap gap-1 mb-3">
          {node.linked_resources.problems?.map(p => (
            <Link key={p.id} to={`/problems/${p.slug}`} className="text-[10px] px-1.5 py-0.5 rounded bg-dark-700 text-accent-cyan hover:bg-dark-600 transition-colors">
              {p.title}
            </Link>
          ))}
          {node.linked_resources.channels?.map(c => (
            <span key={c.id} className="text-[10px] px-1.5 py-0.5 rounded bg-dark-700 text-blue-400">{c.name}</span>
          ))}
        </div>
      )}

      {isAvailable && (
        <button
          onClick={handleComplete}
          className="w-full py-1.5 text-xs font-bold rounded-lg bg-accent-cyan text-dark-900 hover:bg-accent-cyan/80 transition-colors"
        >
          Mark Complete
        </button>
      )}
      {isCompleted && (
        <div className="flex items-center gap-1 text-xs text-emerald-400">
          <Trophy className="w-3 h-3" />
          Completed
        </div>
      )}
    </div>
  );
}

function ConnectionSvg({ containerRef, nodes }) {
  const [paths, setPaths] = useState([]);

  useLayoutEffect(() => {
    if (!containerRef.current || !nodes.length) return;

    const container = containerRef.current.getBoundingClientRect();
    const nodeEls = containerRef.current.querySelectorAll('[data-node-id]');
    const positions = {};

    nodeEls.forEach((el) => {
      const id = parseInt(el.getAttribute('data-node-id'));
      const rect = el.getBoundingClientRect();
      positions[id] = {
        x: rect.left + rect.width / 2 - container.left,
        y: rect.top + rect.height / 2 - container.top,
        top: rect.top - container.top,
        bottom: rect.bottom - container.top,
      };
    });

    const newPaths = [];

    nodes.forEach((node) => {
      const childPos = positions[node.id];
      if (!childPos) return;

      // Parent connection
      if (node.parent) {
        const parentPos = positions[node.parent];
        if (parentPos) {
          newPaths.push({
            key: `parent-${node.parent}-${node.id}`,
            d: bezierPath(parentPos.x, parentPos.bottom, childPos.x, childPos.top),
            color: NODE_COLORS[node.node_type]?.line || '#64748b',
            dashed: false,
          });
        }
      }

      // Prerequisite connections
      (node.prerequisites || []).forEach((prereqId) => {
        const prereqPos = positions[prereqId];
        if (prereqPos) {
          newPaths.push({
            key: `prereq-${prereqId}-${node.id}`,
            d: bezierPath(prereqPos.x, prereqPos.bottom, childPos.x, childPos.top),
            color: '#64748b',
            dashed: true,
          });
        }
      });
    });

    setPaths(newPaths);
  }, [nodes, containerRef]);

  return (
    <svg
      className="absolute inset-0 pointer-events-none z-0"
      style={{ width: '100%', height: '100%' }}
    >
      {paths.map((p) => (
        <path
          key={p.key}
          d={p.d}
          fill="none"
          stroke={p.color}
          strokeWidth={p.dashed ? 1.5 : 2}
          strokeDasharray={p.dashed ? '6 4' : 'none'}
          opacity={0.5}
        />
      ))}
    </svg>
  );
}

function bezierPath(x1, y1, x2, y2) {
  const midY = (y1 + y2) / 2;
  return `M ${x1} ${y1} C ${x1} ${midY}, ${x2} ${midY}, ${x2} ${y2}`;
}

export default function SkillTreePage() {
  const { roleSlug } = useParams();
  const { profile, showToast, refresh } = useGame();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const containerRef = useRef(null);

  const loadTree = useCallback(async () => {
    try {
      const res = await api.getSkillTree(roleSlug);
      setData(res);
    } catch (e) {
      showToast('Failed to load skill tree', 'error');
    } finally {
      setLoading(false);
    }
  }, [roleSlug, showToast]);

  useEffect(() => {
    loadTree();
  }, [loadTree]);

  const handleComplete = useCallback((res) => {
    showToast(`Node completed! +${res.xp_earned} XP`, 'success');
    refresh();
    loadTree();
  }, [showToast, refresh, loadTree]);

  if (loading) {
    return (
      <div className="min-h-screen pt-24 px-4 flex items-center justify-center">
        <div className="text-gray-400">Loading skill tree...</div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="min-h-screen pt-24 px-4 flex items-center justify-center">
        <div className="text-gray-400">Skill tree not found</div>
      </div>
    );
  }

  const { role, nodes } = data;

  // Group nodes by row (y_position) for layout
  const rows = {};
  nodes.forEach((node) => {
    const y = Math.round(node.y_position);
    if (!rows[y]) rows[y] = [];
    rows[y].push(node);
  });
  const sortedRows = Object.keys(rows)
    .sort((a, b) => a - b)
    .map((y) => rows[y].sort((a, b) => a.x_position - b.x_position));

  const completedCount = nodes.filter((n) => n.user_status?.status === 'completed').length;
  const totalCount = nodes.length;
  const progressPct = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  return (
    <div className="min-h-screen pt-24 px-4 pb-12">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <div className="flex items-center gap-3 mb-1">
              <TreePine className="w-7 h-7 text-accent-cyan" />
              <h1 className="text-3xl font-bold text-white">{role.name} Skill Tree</h1>
            </div>
            <p className="text-gray-400 text-sm">{role.description}</p>
            {role.job_titles?.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-2">
                {role.job_titles.map((title, i) => (
                  <span key={i} className="text-xs px-2 py-0.5 rounded-full bg-dark-700 text-gray-300 border border-dark-600">
                    {title}
                  </span>
                ))}
                {role.salary_range && (
                  <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                    {role.salary_range}
                  </span>
                )}
              </div>
            )}
          </div>
          <div className="bg-dark-800 border border-dark-600 rounded-xl px-5 py-3">
            <div className="flex items-center gap-3">
              <div className="text-2xl font-bold text-white">{progressPct}%</div>
              <div>
                <div className="text-xs text-gray-400">Progress</div>
                <div className="text-xs text-gray-500">{completedCount}/{totalCount} nodes</div>
              </div>
            </div>
            <div className="w-40 h-2 bg-dark-600 rounded-full mt-2 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-accent-cyan to-accent-purple rounded-full"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>
        </div>

        {/* Skill Tree Visualization */}
        <div
          ref={containerRef}
          className="relative bg-dark-800/50 border border-dark-700 rounded-2xl p-6 overflow-x-auto"
        >
          <ConnectionSvg containerRef={containerRef} nodes={nodes} />
          <div className="relative z-10 min-w-max">
            {sortedRows.map((row, rowIdx) => (
              <div key={rowIdx} className="flex items-center justify-center gap-6 mb-8">
                {row.map((node) => (
                  <SkillNodeCard
                    key={node.id}
                    node={node}
                    onComplete={handleComplete}
                  />
                ))}
              </div>
            ))}
          </div>
        </div>

        {/* Legend */}
        <div className="flex flex-wrap gap-4 mt-6">
          {Object.entries(NODE_COLORS).map(([type, colors]) => (
            <div key={type} className="flex items-center gap-2">
              <div className={`w-3 h-3 rounded-full ${colors.dot}`} />
              <span className="text-xs text-gray-400 capitalize">{type.replace('_', ' ')}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
