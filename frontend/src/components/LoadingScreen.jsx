import { Bot } from 'lucide-react';

export default function LoadingScreen() {
  return (
    <div className="fixed inset-0 bg-dark-900 flex items-center justify-center z-50">
      <div className="text-center">
        <Bot className="w-12 h-12 text-accent-cyan mx-auto mb-4 animate-bounce" />
        <h2 className="text-xl font-bold text-white mb-2">Loading RoboGuide</h2>
        <div className="w-48 h-1 bg-dark-700 rounded-full overflow-hidden mx-auto">
          <div className="h-full bg-gradient-to-r from-accent-cyan to-accent-purple rounded-full animate-pulse" style={{ width: '60%' }} />
        </div>
      </div>
    </div>
  );
}
