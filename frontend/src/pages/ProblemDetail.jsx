import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { api } from '../api';
import { useGame } from '../context/GameContext';
import {
  BookOpen, Clock, Zap, CheckCircle, Circle, Bookmark, Lightbulb, Eye,
  MessageSquare, ExternalLink, ChevronDown, ChevronUp, Send, ArrowLeft,
  ThumbsUp, FileText, Target
} from 'lucide-react';

const diffColors = {
  beginner: 'text-emerald-400 border-emerald-500/20 bg-emerald-500/5',
  easy: 'text-green-400 border-green-500/20 bg-green-500/5',
  medium: 'text-yellow-400 border-yellow-500/20 bg-yellow-500/5',
  hard: 'text-red-400 border-red-500/20 bg-red-500/5',
  expert: 'text-purple-400 border-purple-500/20 bg-purple-500/5',
};

export default function ProblemDetail() {
  const { slug } = useParams();
  const { submitProblem, toggleBookmark, isBookmarked, showToast } = useGame();
  const [problem, setProblem] = useState(null);
  const [discussions, setDiscussions] = useState([]);
  const [notes, setNotes] = useState('');
  const [activeTab, setActiveTab] = useState('description');
  const [expandedHint, setExpandedHint] = useState(null);
  const [showSolution, setShowSolution] = useState(false);
  const [newComment, setNewComment] = useState('');
  const [myNotes, setMyNotes] = useState([]);
  const [statusLoading, setStatusLoading] = useState(false);

  useEffect(() => {
    api.getProblem(slug).then((p) => {
      setProblem(p);
      if (p.id) {
        api.getDiscussions(`?problem_id=${p.id}`).then(setDiscussions);
        api.getNotes(`?problem_id=${p.id}`).then((n) => {
          setMyNotes(n);
          if (n.length > 0) setNotes(n[0].content);
        });
      }
    });
  }, [slug]);

  const handleSubmit = async (status) => {
    if (!problem) return;
    setStatusLoading(true);
    try {
      await submitProblem(problem.id, status, notes);
      const updated = await api.getProblem(slug);
      setProblem(updated);
    } finally {
      setStatusLoading(false);
    }
  };

  const handleSaveNotes = async () => {
    if (!problem) return;
    await api.saveNote({ problem_id: problem.id, content: notes });
    showToast('Notes saved', 'success');
  };

  const handlePostComment = async () => {
    if (!newComment.trim() || !problem) return;
    await api.createDiscussion({ problem_id: problem.id, content: newComment.trim() });
    setNewComment('');
    const updated = await api.getDiscussions(`?problem_id=${problem.id}`);
    setDiscussions(updated);
  };

  const handleUpvote = async (id) => {
    await api.upvoteDiscussion(id);
    const updated = await api.getDiscussions(`?problem_id=${problem.id}`);
    setDiscussions(updated);
  };

  if (!problem) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center text-gray-500">
        <BookOpen className="w-10 h-10 mx-auto mb-3 animate-pulse" />
        Loading problem...
      </div>
    );
  }

  const userStatus = problem.user_submission?.status;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <Link to="/problems" className="text-gray-500 hover:text-white transition-colors">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <h1 className="text-2xl font-bold text-white">{problem.title}</h1>
        <div className={`px-2 py-0.5 rounded text-xs font-medium border capitalize ${diffColors[problem.difficulty] || ''}`}>
          {problem.difficulty}
        </div>
        {problem.is_daily && (
          <span className="px-2 py-0.5 rounded text-xs font-medium bg-accent-gold/10 text-accent-gold border border-accent-gold/20">
            Daily
          </span>
        )}
        <button
          onClick={() => toggleBookmark('problem', problem.id)}
          className="ml-auto text-gray-500 hover:text-accent-cyan transition-colors"
        >
          {isBookmarked('problem', problem.id)
            ? <Bookmark className="w-5 h-5 fill-accent-cyan text-accent-cyan" />
            : <Bookmark className="w-5 h-5" />}
        </button>
      </div>

      <div className="flex items-center gap-4 text-sm text-gray-400 mb-6">
        <span className="flex items-center gap-1"><Zap className="w-4 h-4 text-accent-gold" />{problem.xp_reward} XP</span>
        <span className="flex items-center gap-1"><Clock className="w-4 h-4" />{problem.estimated_minutes}m</span>
        <span className="flex items-center gap-1"><Target className="w-4 h-4" />{problem.acceptance_rate}% acceptance</span>
        <span className="flex items-center gap-1"><MessageSquare className="w-4 h-4" />{problem.discussions_count} discussions</span>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="lg:col-span-2">
          {/* Tabs */}
          <div className="flex items-center gap-1 mb-4 bg-dark-800 border border-dark-600/30 rounded-xl p-1 w-fit">
            {[
              { key: 'description', label: 'Description', icon: FileText },
              { key: 'hints', label: 'Hints', icon: Lightbulb },
              { key: 'solution', label: 'Solution', icon: Eye },
              { key: 'discussions', label: 'Discussions', icon: MessageSquare },
            ].map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                  activeTab === tab.key ? 'bg-dark-700 text-white' : 'text-gray-400 hover:text-white'
                }`}
              >
                <tab.icon className="w-4 h-4" />
                {tab.label}
              </button>
            ))}
          </div>

          <div className="bg-dark-800 border border-dark-600/30 rounded-2xl p-6 min-h-[400px]">
            {activeTab === 'description' && (
              <div>
                <h3 className="text-lg font-bold text-white mb-4">Problem Statement</h3>
                <p className="text-gray-300 leading-relaxed whitespace-pre-line mb-6">{problem.description}</p>

                {problem.prerequisites_list?.length > 0 && (
                  <div className="mb-6">
                    <h4 className="text-sm font-bold text-white mb-2">Prerequisites</h4>
                    <div className="flex flex-wrap gap-2">
                      {problem.prerequisites_list.map((pr) => (
                        <Link
                          key={pr.id}
                          to={`/problems/${pr.slug}`}
                          className="text-xs px-3 py-1.5 rounded-lg bg-dark-700 border border-dark-600/30 text-gray-300 hover:text-accent-cyan hover:border-accent-cyan/30 transition-all"
                        >
                          {pr.title}
                        </Link>
                      ))}
                    </div>
                  </div>
                )}

                {problem.resources?.length > 0 && (
                  <div>
                    <h4 className="text-sm font-bold text-white mb-2">Resources</h4>
                    <div className="space-y-2">
                      {problem.resources.map((r, idx) => (
                        <a
                          key={idx}
                          href={r.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-2 text-sm text-accent-cyan hover:underline"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                          {r.title} ({r.type})
                        </a>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'hints' && (
              <div>
                <h3 className="text-lg font-bold text-white mb-4">Hints</h3>
                {problem.hints?.length === 0 && <p className="text-gray-500">No hints available for this problem.</p>}
                <div className="space-y-3">
                  {problem.hints?.map((hint, idx) => (
                    <div
                      key={idx}
                      className="border border-dark-600/30 rounded-xl overflow-hidden"
                    >
                      <button
                        onClick={() => setExpandedHint(expandedHint === idx ? null : idx)}
                        className="w-full flex items-center justify-between px-4 py-3 text-sm font-medium text-gray-300 hover:text-white hover:bg-dark-700/30 transition-all"
                      >
                        <span>Hint {idx + 1}</span>
                        {expandedHint === idx ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                      </button>
                      {expandedHint === idx && (
                        <div className="px-4 pb-3 text-sm text-gray-400">{hint}</div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeTab === 'solution' && (
              <div>
                <h3 className="text-lg font-bold text-white mb-4">Solution</h3>
                {!showSolution ? (
                  <div className="text-center py-12">
                    <Eye className="w-10 h-10 text-gray-600 mx-auto mb-3" />
                    <p className="text-gray-400 mb-4">Ready to see the solution?</p>
                    <button
                      onClick={() => setShowSolution(true)}
                      className="px-6 py-2.5 bg-dark-700 border border-dark-600 text-white rounded-xl text-sm font-medium hover:bg-dark-600 transition-all"
                    >
                      Reveal Solution
                    </button>
                  </div>
                ) : (
                  <div className="text-gray-300 leading-relaxed whitespace-pre-line">{problem.solution}</div>
                )}
              </div>
            )}

            {activeTab === 'discussions' && (
              <div>
                <h3 className="text-lg font-bold text-white mb-4">Discussions</h3>
                <div className="flex gap-2 mb-6">
                  <input
                    type="text"
                    value={newComment}
                    onChange={(e) => setNewComment(e.target.value)}
                    placeholder="Share your thoughts or ask a question..."
                    className="flex-1 bg-dark-900 border border-dark-600 rounded-xl px-4 py-2.5 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-accent-cyan"
                  />
                  <button
                    onClick={handlePostComment}
                    className="px-4 py-2.5 bg-accent-cyan text-dark-900 rounded-xl text-sm font-bold hover:bg-cyan-300 transition-all"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </div>
                <div className="space-y-4">
                  {discussions.length === 0 && <p className="text-gray-500 text-sm">No discussions yet. Be the first!</p>}
                  {discussions.map((d) => (
                    <div key={d.id} className="bg-dark-900/50 border border-dark-600/20 rounded-xl p-4">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm font-medium text-white">{d.username}</span>
                        <span className="text-xs text-gray-500">{new Date(d.created_at).toLocaleDateString()}</span>
                      </div>
                      <p className="text-sm text-gray-300 mb-3">{d.content}</p>
                      <button
                        onClick={() => handleUpvote(d.id)}
                        className="flex items-center gap-1 text-xs text-gray-500 hover:text-accent-cyan transition-colors"
                      >
                        <ThumbsUp className="w-3.5 h-3.5" />
                        {d.upvotes}
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Status Card */}
          <div className="bg-dark-800 border border-dark-600/30 rounded-2xl p-6">
            <h3 className="text-sm font-bold text-white mb-4 uppercase tracking-wider">Your Status</h3>
            <div className="space-y-2 mb-4">
              <button
                onClick={() => handleSubmit('solved')}
                disabled={statusLoading || userStatus === 'solved'}
                className={`w-full flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-bold transition-all ${
                  userStatus === 'solved'
                    ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 cursor-default'
                    : 'bg-emerald-500 hover:bg-emerald-400 text-white'
                }`}
              >
                <CheckCircle className="w-4 h-4" />
                {userStatus === 'solved' ? 'Solved' : 'Mark as Solved'}
              </button>
              <button
                onClick={() => handleSubmit('attempted')}
                disabled={statusLoading || userStatus === 'attempted'}
                className={`w-full flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-bold transition-all ${
                  userStatus === 'attempted'
                    ? 'bg-yellow-500/10 text-yellow-400 border border-yellow-500/20 cursor-default'
                    : 'bg-dark-700 border border-dark-600 text-white hover:bg-dark-600'
                }`}
              >
                <Circle className="w-4 h-4" />
                {userStatus === 'attempted' ? 'Attempted' : 'Mark as Attempted'}
              </button>
            </div>
            {userStatus === 'solved' && (
              <div className="text-center text-sm text-emerald-400 font-medium">
                <Zap className="w-4 h-4 inline mr-1" />
                You earned {problem.xp_reward} XP!
              </div>
            )}
          </div>

          {/* Notes */}
          <div className="bg-dark-800 border border-dark-600/30 rounded-2xl p-6">
            <h3 className="text-sm font-bold text-white mb-4 uppercase tracking-wider">My Notes</h3>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Write your notes here..."
              className="w-full h-32 bg-dark-900 border border-dark-600 rounded-xl px-4 py-3 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-accent-cyan resize-none mb-3"
            />
            <button
              onClick={handleSaveNotes}
              className="w-full py-2 bg-dark-700 border border-dark-600 text-white rounded-xl text-sm font-medium hover:bg-dark-600 transition-all"
            >
              Save Notes
            </button>
          </div>

          {/* Topics */}
          <div className="bg-dark-800 border border-dark-600/30 rounded-2xl p-6">
            <h3 className="text-sm font-bold text-white mb-4 uppercase tracking-wider">Topics</h3>
            <div className="flex flex-wrap gap-2">
              {problem.topics_list?.map((t) => (
                <Link
                  key={t.id}
                  to={`/problems?topic=${t.slug}`}
                  className="text-xs px-2 py-1 rounded-md bg-dark-700 text-gray-300 border border-dark-600/20 hover:text-accent-cyan transition-colors"
                >
                  {t.name}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
