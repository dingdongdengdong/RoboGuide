import { useState } from 'react';
import { Code, Eye, Brain, Cpu, Box, Wrench, ChevronRight, Check, Zap, Star, Clock, BookOpen } from 'lucide-react';
import { useGame } from '../context/GameContext';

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
  const [selectedRole, setSelectedRole] = useState(null);

  const roles = [
    {
      id: 1,
      name: 'CS & Software Engineer (Robotics)',
      slug: 'cs-software-robotics',
      description: 'Build the brain of robots. Focus on middleware, algorithms, software architecture, and system integration.',
      icon: 'code',
      skills: ['C++/Python', 'ROS2', 'Real-time Systems', 'Software Architecture', 'Linux'],
      color: 'cyan',
      difficulty: 'intermediate',
    },
    {
      id: 2,
      name: 'Computer Vision Engineer (Robotics)',
      slug: 'cv-robotics',
      description: 'Give robots eyes. Focus on perception, object detection, SLAM, and sensor fusion.',
      icon: 'eye',
      skills: ['OpenCV', 'PyTorch/TensorFlow', 'Camera Models', 'SLAM', 'Sensor Fusion'],
      color: 'purple',
      difficulty: 'advanced',
    },
    {
      id: 3,
      name: 'AI / Deep Learning Researcher',
      slug: 'ai-researcher',
      description: 'Push the boundaries of robot intelligence. Focus on RL, imitation learning, and foundation models.',
      icon: 'brain',
      skills: ['PyTorch', 'Reinforcement Learning', 'Transformers', 'Python', 'Math'],
      color: 'emerald',
      difficulty: 'advanced',
    },
    {
      id: 4,
      name: 'Electronics & Embedded Engineer',
      slug: 'electronics-robotics',
      description: 'Build the nervous system. Focus on microcontrollers, motor control, PCBs, and low-level programming.',
      icon: 'cpu',
      skills: ['C/C++', 'Embedded Linux', 'PCB Design', 'Motor Control', 'RTOS'],
      color: 'orange',
      difficulty: 'intermediate',
    },
    {
      id: 5,
      name: 'Simulation & Digital Twin Engineer',
      slug: 'simulation-engineer',
      description: 'Build virtual worlds for robots. Focus on physics simulators, NVIDIA Isaac Sim, and synthetic data.',
      icon: 'box',
      skills: ['Isaac Sim/Gazebo', 'Python', '3D Modeling', 'Physics Engines', 'USD'],
      color: 'blue',
      difficulty: 'beginner',
    },
    {
      id: 6,
      name: 'Mechatronics & Hardware Builder',
      slug: 'mechatronics-builder',
      description: 'Design and build physical robots. Focus on mechanics, 3D printing, actuators, and rapid prototyping.',
      icon: 'wrench',
      skills: ['CAD/3D Printing', 'Arduino/Raspberry Pi', 'Actuators', 'Mechanical Design', 'Rapid Prototyping'],
      color: 'red',
      difficulty: 'beginner',
    },
  ];

  const handleSelect = async (roleId) => {
    setSelectedRole(roleId);
    await selectRole(roleId);
  };

  return (
    <section id="roles" className="py-24 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-dark-700/50 border border-dark-600/30 text-xs font-medium text-gray-400 mb-4">
            <Zap className="w-3 h-3 text-accent-gold" />
            Gamification
          </div>
          <h2 className="text-3xl sm:text-5xl font-bold mb-4">
            Choose Your <span className="gradient-text">Path</span>
          </h2>
          <p className="text-gray-400 max-w-xl mx-auto">
            Select a robotics specialization to unlock personalized quests, recommended resources,
            and track your XP progress.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {roles.map((role) => {
            const Icon = iconMap[role.icon] || Code;
            const isSelected = profile?.selected_role?.id === role.id;
            return (
              <div
                key={role.id}
                className={`relative rounded-2xl border p-6 transition-all duration-300 cursor-pointer ${
                  isSelected
                    ? 'border-accent-cyan bg-accent-cyan/5 shadow-lg shadow-accent-cyan/10'
                    : colorMap[role.color]
                }`}
                onClick={() => handleSelect(role.id)}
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
                      {Array.from({ length: difficultyStars[role.difficulty] }).map((_, i) => (
                        <Star key={i} className="w-3 h-3 fill-accent-gold text-accent-gold" />
                      ))}
                      <span className="text-xs text-gray-500 ml-1 capitalize">{role.difficulty}</span>
                    </div>
                  </div>
                </div>
                <p className="text-sm text-gray-400 mb-4 leading-relaxed">{role.description}</p>
                <div className="flex flex-wrap gap-2 mb-4">
                  {role.skills.map((skill) => (
                    <span key={skill} className="text-xs px-2 py-1 rounded-md bg-dark-800 border border-dark-600/30 text-gray-300">
                      {skill}
                    </span>
                  ))}
                </div>
                <div className="flex items-center justify-between pt-4 border-t border-dark-600/20">
                  <span className="text-xs text-gray-500 flex items-center gap-1">
                    <BookOpen className="w-3 h-3" />
                    {role.skills.length} core skills
                  </span>
                  <span className="text-xs font-medium text-accent-cyan flex items-center gap-1 group">
                    {isSelected ? 'Selected' : 'Select Path'}
                    <ChevronRight className="w-3 h-3 group-hover:translate-x-1 transition-transform" />
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
