import { useState, useEffect } from 'react';
import { api } from '../api';
import { MessageSquare, ThumbsUp, Send, Filter, User } from 'lucide-react';

export default function Community() {
  const [discussions, setDiscussions] = useState([]);
  const [filter, setFilter] = useState('all');
  const [newComment, setNewComment] = useState('');
  const [posting, setPosting] = useState(false);

  useEffect(() => {
    fetchDiscussions();
  }, [filter]);

  const fetchDiscussions = () => {
    api.getDiscussions().then(setDiscussions);
  };

  const handlePost = async () => {
    if (!newComment.trim()) return;
    setPosting(true);
    try {
      await api.createDiscussion({ content: newComment.trim() });
      setNewComment('');
      fetchDiscussions();
    } finally {
      setPosting(false);
    }
  };

  const handleUpvote = async (id) => {
    await api.upvoteDiscussion(id);
    fetchDiscussions();
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white mb-2">Community</h1>
        <p className="text-gray-400">Discuss problems, share insights, and learn together.</p>
      </div>

      {/* Post Box */}
      <div className="bg-dark-800 border border-dark-600/30 rounded-2xl p-6 mb-8">
        <div className="flex gap-3">
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-accent-cyan to-accent-purple flex items-center justify-center text-sm font-bold text-white shrink-0">
            You
          </div>
          <div className="flex-1">
            <textarea
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              placeholder="Share your thoughts, ask a question, or post a resource..."
              className="w-full bg-dark-900 border border-dark-600 rounded-xl px-4 py-3 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-accent-cyan resize-none h-24 mb-3"
            />
            <div className="flex justify-end">
              <button
                onClick={handlePost}
                disabled={posting || !newComment.trim()}
                className="flex items-center gap-2 px-6 py-2.5 bg-accent-cyan text-dark-900 rounded-xl text-sm font-bold hover:bg-cyan-300 transition-all disabled:opacity-50"
              >
                <Send className="w-4 h-4" />
                {posting ? 'Posting...' : 'Post'}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Discussions */}
      <div className="space-y-4">
        {discussions.length === 0 && (
          <div className="text-center py-12 text-gray-500">
            <MessageSquare className="w-10 h-10 mx-auto mb-3 opacity-30" />
            <p>No discussions yet. Be the first to start a conversation!</p>
          </div>
        )}
        {discussions.map((d) => (
          <div key={d.id} className="bg-dark-800 border border-dark-600/30 rounded-2xl p-6 card-hover">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-full bg-dark-700 flex items-center justify-center text-sm font-bold text-white border border-dark-600/30 shrink-0">
                {d.username?.slice(0, 2).toUpperCase()}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-sm font-bold text-white">{d.username}</span>
                  <span className="text-xs text-gray-500">{new Date(d.created_at).toLocaleDateString()}</span>
                  {d.is_pinned && (
                    <span className="text-xs px-2 py-0.5 rounded bg-accent-gold/10 text-accent-gold border border-accent-gold/20 font-medium">
                      Pinned
                    </span>
                  )}
                </div>
                <p className="text-sm text-gray-300 leading-relaxed mb-3">{d.content}</p>
                <div className="flex items-center gap-4">
                  <button
                    onClick={() => handleUpvote(d.id)}
                    className="flex items-center gap-1 text-sm text-gray-500 hover:text-accent-cyan transition-colors"
                  >
                    <ThumbsUp className="w-4 h-4" />
                    {d.upvotes}
                  </button>
                  <span className="text-sm text-gray-500 flex items-center gap-1">
                    <MessageSquare className="w-4 h-4" />
                    {d.replies_count} replies
                  </span>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
