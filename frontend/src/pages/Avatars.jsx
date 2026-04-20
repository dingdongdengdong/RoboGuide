import { useGame } from '../context/GameContext';
import { Sparkles, Lock, Check, User } from 'lucide-react';

function AvatarPreview({ avatar, size = 64 }) {
  // Generate a fun SVG avatar based on style and colors
  const { color_primary = '#00f0ff', color_secondary = '#b829f7', style, svg_data } = avatar;
  
  if (svg_data && svg_data.startsWith('<svg')) {
    return <div dangerouslySetInnerHTML={{ __html: svg_data.replace(/width="[^"]*"/, `width="${size}"`).replace(/height="[^"]*"/, `height="${size}"`) }} />;
  }

  // Default generated avatar
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none">
      <circle cx="32" cy="32" r="30" fill={color_primary} opacity="0.2" stroke={color_primary} strokeWidth="2" />
      <circle cx="32" cy="24" r="10" fill={color_primary} opacity="0.6" />
      <path d="M16 52c0-8.8 7.2-16 16-16s16 7.2 16 16" stroke={color_secondary} strokeWidth="3" strokeLinecap="round" />
      {style === 'robot' && (
        <>
          <rect x="26" y="20" width="4" height="4" rx="1" fill={color_secondary} />
          <rect x="34" y="20" width="4" height="4" rx="1" fill={color_secondary} />
          <rect x="28" y="28" width="8" height="2" rx="1" fill={color_secondary} />
        </>
      )}
      {style === 'drone' && (
        <>
          <line x1="14" y1="24" x2="22" y2="24" stroke={color_secondary} strokeWidth="2" />
          <line x1="42" y1="24" x2="50" y2="24" stroke={color_secondary} strokeWidth="2" />
          <circle cx="32" cy="24" r="3" fill={color_secondary} />
        </>
      )}
      {style === 'engineer' && (
        <>
          <rect x="24" y="14" width="16" height="4" rx="1" fill={color_secondary} />
          <circle cx="28" cy="22" r="2" fill={color_secondary} />
          <circle cx="36" cy="22" r="2" fill={color_secondary} />
        </>
      )}
    </svg>
  );
}

export default function Avatars() {
  const { profile, avatars, selectAvatar, xpProgress } = useGame();

  if (!profile || !avatars.length) {
    return (
      <div className="min-h-screen pt-24 px-4 flex items-center justify-center">
        <div className="text-gray-400">Loading avatars...</div>
      </div>
    );
  }

  const currentAvatarId = profile.avatar?.id;

  const getRarityColor = (rarity) => {
    switch (rarity) {
      case 'legendary': return 'border-yellow-400/50 bg-yellow-400/10';
      case 'epic': return 'border-purple-400/50 bg-purple-400/10';
      case 'rare': return 'border-blue-400/50 bg-blue-400/10';
      default: return 'border-dark-600 bg-dark-800';
    }
  };

  return (
    <div className="min-h-screen pt-24 px-4 pb-12">
      <div className="max-w-5xl mx-auto">
        <div className="flex items-center gap-3 mb-2">
          <User className="w-7 h-7 text-accent-cyan" />
          <h1 className="text-3xl font-bold text-white">Avatar Collection</h1>
        </div>
        <p className="text-gray-400 mb-8">Unlock new avatars by leveling up and earning XP.</p>

        {/* Current Avatar */}
        <div className="bg-dark-800 border border-dark-600 rounded-2xl p-6 mb-8">
          <div className="flex items-center gap-6">
            <div className="w-20 h-20 rounded-2xl bg-dark-700 flex items-center justify-center border border-dark-600">
              {currentAvatarId ? (
                <AvatarPreview avatar={avatars.find(a => a.id === currentAvatarId) || avatars[0]} size={64} />
              ) : (
                <User className="w-10 h-10 text-gray-500" />
              )}
            </div>
            <div>
              <h2 className="text-xl font-bold text-white">{profile.display_name || profile.username}</h2>
              <div className="flex items-center gap-3 mt-1">
                <span className="text-sm text-gray-400">Lv.{profile.level}</span>
                <div className="w-24 h-2 bg-dark-600 rounded-full overflow-hidden">
                  <div className="h-full bg-gradient-to-r from-accent-cyan to-accent-purple rounded-full" style={{ width: `${xpProgress}%` }} />
                </div>
                <span className="text-sm text-accent-gold">{profile.xp} XP</span>
              </div>
            </div>
          </div>
        </div>

        {/* Avatar Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
          {avatars.map((avatar) => {
            const isUnlocked = avatar.is_unlocked;
            const isSelected = avatar.id === currentAvatarId;
            const rarityClass = getRarityColor(avatar.rarity);

            return (
              <button
                key={avatar.id}
                onClick={() => isUnlocked && selectAvatar(avatar.id)}
                disabled={!isUnlocked}
                className={`relative rounded-2xl border p-4 flex flex-col items-center gap-3 transition-all ${
                  isSelected
                    ? 'border-accent-cyan bg-accent-cyan/10 ring-1 ring-accent-cyan'
                    : isUnlocked
                    ? `border-dark-600 bg-dark-800 hover:border-dark-500 hover:bg-dark-700 cursor-pointer`
                    : 'border-dark-700 bg-dark-900/50 opacity-60 cursor-not-allowed'
                }`}
              >
                {isSelected && (
                  <div className="absolute top-2 right-2 w-5 h-5 rounded-full bg-accent-cyan flex items-center justify-center">
                    <Check className="w-3 h-3 text-dark-900" />
                  </div>
                )}
                {!isUnlocked && (
                  <div className="absolute top-2 right-2">
                    <Lock className="w-4 h-4 text-gray-500" />
                  </div>
                )}
                <div className={`w-16 h-16 rounded-xl flex items-center justify-center ${isUnlocked ? rarityClass : 'bg-dark-800'}`}>
                  {isUnlocked ? (
                    <AvatarPreview avatar={avatar} size={56} />
                  ) : (
                    <Sparkles className="w-6 h-6 text-gray-600" />
                  )}
                </div>
                <div className="text-center">
                  <p className={`text-sm font-semibold ${isUnlocked ? 'text-white' : 'text-gray-500'}`}>{avatar.name}</p>
                  {!isUnlocked && (
                    <p className="text-xs text-gray-600 mt-0.5">
                      Lv.{avatar.unlock_level} · {avatar.unlock_xp} XP
                    </p>
                  )}
                  {avatar.rarity !== 'common' && (
                    <span className={`text-[10px] uppercase font-bold tracking-wider mt-1 inline-block px-1.5 py-0.5 rounded ${
                      avatar.rarity === 'legendary' ? 'text-yellow-400 bg-yellow-400/10' :
                      avatar.rarity === 'epic' ? 'text-purple-400 bg-purple-400/10' :
                      'text-blue-400 bg-blue-400/10'
                    }`}>
                      {avatar.rarity}
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
