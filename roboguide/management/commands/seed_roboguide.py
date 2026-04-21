from django.core.management.base import BaseCommand
from roboguide.models import (
    Topic, YouTubeChannel, GitHubProject, RolePath, Problem, StudyPlan,
    StudyPlanItem, Badge, Quest, DailyChallenge, Avatar, SkillNode, UserSkillNode
)
from django.utils import timezone
from datetime import date


class Command(BaseCommand):
    help = 'Seed RoboGuide with initial data'

    def handle(self, *args, **kwargs):
        self.seed_topics()
        self.seed_channels()
        self.seed_projects()
        self.seed_roles()
        self.seed_problems()
        self.seed_study_plans()
        self.seed_avatars()
        self.seed_skill_trees()
        self.seed_badges()
        self.seed_quests()
        self.seed_daily_challenges()
        self.stdout.write(self.style.SUCCESS('Successfully seeded RoboGuide data!'))

    def seed_topics(self):
        Topic.objects.all().delete()
        topics_data = [
            {'name': 'ROS2 Fundamentals', 'slug': 'ros2-fundamentals', 'description': 'Core ROS2 concepts: nodes, topics, services, actions.', 'icon': 'bot', 'color': 'cyan'},
            {'name': 'SLAM', 'slug': 'slam', 'description': 'Simultaneous Localization and Mapping algorithms.', 'icon': 'map', 'color': 'blue'},
            {'name': 'Path Planning', 'slug': 'path-planning', 'description': 'A* Dijkstra, RRT, and sampling-based planners.', 'icon': 'route', 'color': 'purple'},
            {'name': 'Computer Vision', 'slug': 'computer-vision', 'description': 'Image processing, object detection, and segmentation.', 'icon': 'eye', 'color': 'pink'},
            {'name': 'Deep Learning', 'slug': 'deep-learning', 'description': 'Neural networks for robotics perception and control.', 'icon': 'brain', 'color': 'emerald'},
            {'name': 'Reinforcement Learning', 'slug': 'reinforcement-learning', 'description': 'RL for robot policy learning.', 'icon': 'zap', 'color': 'yellow'},
            {'name': 'Kinematics', 'slug': 'kinematics', 'description': 'Forward and inverse kinematics for manipulators.', 'icon': 'move', 'color': 'orange'},
            {'name': 'Dynamics & Control', 'slug': 'dynamics-control', 'description': 'PID, MPC, and robot dynamics.', 'icon': 'sliders', 'color': 'red'},
            {'name': 'Sensor Fusion', 'slug': 'sensor-fusion', 'description': 'Kalman filters, particle filters, and multi-sensor integration.', 'icon': 'git-merge', 'color': 'indigo'},
            {'name': 'Simulation', 'slug': 'simulation', 'description': 'Gazebo, Isaac Sim, and physics engines.', 'icon': 'box', 'color': 'teal'},
            {'name': 'Embedded Systems', 'slug': 'embedded-systems', 'description': 'Microcontrollers, RTOS, and low-level programming.', 'icon': 'cpu', 'color': 'gray'},
            {'name': 'Drone Autonomy', 'slug': 'drone-autonomy', 'description': 'PX4, MAVLink, and aerial robotics.', 'icon': 'plane', 'color': 'sky'},
        ]
        for t in topics_data:
            Topic.objects.create(**t)
        self.stdout.write(f'Created {len(topics_data)} topics')

    def seed_channels(self):
        YouTubeChannel.objects.all().delete()
        channels = [
            {'name': 'Articulated Robotics', 'category': 'ros', 'subscriber_count': '85K+', 'featured_topics': ['ROS2', 'Mobile Robots', 'Simulation'], 'url': 'https://www.youtube.com/@ArticulatedRobotics', 'description': 'Hands-on tutorials for building robots with ROS2, Gazebo, and real hardware.'},
            {'name': 'Tiziano Fiorenzani', 'category': 'ros', 'subscriber_count': '45K+', 'featured_topics': ['ROS2', 'Drones', 'Path Planning'], 'url': 'https://www.youtube.com/@TizianoFiorenzani', 'description': 'Aerial robotics and ROS2 tutorials with clear explanations.'},
            {'name': 'NVIDIA Omniverse', 'category': 'ros', 'subscriber_count': '120K+', 'featured_topics': ['Isaac Sim', 'ROS2', 'Simulation'], 'url': 'https://www.youtube.com/@NVIDIAOmniverse', 'description': "NVIDIA's official channel for Omniverse and Isaac Sim robotics simulation."},
            {'name': 'Cyrill Stachniss', 'category': 'slam', 'subscriber_count': '55K+', 'featured_topics': ['SLAM', 'Probabilistic Robotics', 'Mapping'], 'url': 'https://www.youtube.com/@CyrillStachniss', 'description': 'University lectures on SLAM, probabilistic robotics, and autonomous systems.'},
            {'name': 'Stanford CS231n', 'category': 'ai_dl', 'subscriber_count': '200K+', 'featured_topics': ['CNN', 'Computer Vision', 'Deep Learning'], 'url': 'https://www.youtube.com/@stanfordonline', 'description': "Stanford's legendary CS231n Convolutional Neural Networks for Visual Recognition."},
            {'name': '3Blue1Brown', 'category': 'ai_dl', 'subscriber_count': '6M+', 'featured_topics': ['Neural Networks', 'Math', 'Intuition'], 'url': 'https://www.youtube.com/@3blue1brown', 'description': 'Beautiful visual explanations of neural networks and underlying mathematics.'},
            {'name': 'Lex Fridman', 'category': 'ai_dl', 'subscriber_count': '4M+', 'featured_topics': ['AI Podcast', 'Robotics', 'Interviews'], 'url': 'https://www.youtube.com/@lexfridman', 'description': 'Deep conversations with leading researchers in AI and robotics.'},
            {'name': 'Roboflow', 'category': 'cv', 'subscriber_count': '90K+', 'featured_topics': ['Object Detection', 'YOLO', 'Annotation'], 'url': 'https://www.youtube.com/@Roboflow', 'description': 'Computer vision tutorials, YOLO training, dataset management, and deployment.'},
            {'name': 'Learn OpenCV', 'category': 'cv', 'subscriber_count': '70K+', 'featured_topics': ['OpenCV', 'Image Processing', 'Deep Learning'], 'url': 'https://www.youtube.com/@LearnOpenCV', 'description': 'Comprehensive OpenCV and computer vision tutorials with practical projects.'},
            {'name': 'DroneBlocks', 'category': 'aerial', 'subscriber_count': '30K+', 'featured_topics': ['Drones', 'Programming', 'Education'], 'url': 'https://www.youtube.com/@DroneBlocks', 'description': 'Educational drone programming with block-based and Python coding.'},
            {'name': 'Intelligent Quads', 'category': 'aerial', 'subscriber_count': '40K+', 'featured_topics': ['PX4', 'Drone Autonomy', 'ROS'], 'url': 'https://www.youtube.com/@IntelligentQuads', 'description': 'Autonomous drone development with PX4, ROS, and computer vision.'},
            {'name': 'James Bruton', 'category': 'build', 'subscriber_count': '1.5M+', 'featured_topics': ['Robot Builds', '3D Printing', 'Mechatronics'], 'url': 'https://www.youtube.com/@jamesbruton', 'description': 'Creative robot builds combining 3D printing, electronics, and software.'},
        ]
        for ch in channels:
            YouTubeChannel.objects.create(**ch)
        self.stdout.write(f'Created {len(channels)} YouTube channels')

    def seed_projects(self):
        GitHubProject.objects.all().delete()
        projects = [
            {'name': 'ros2', 'category': 'ros_middleware', 'stars': '4.2k', 'description': 'The Robot Operating System 2 - next generation robotics middleware.', 'url': 'https://github.com/ros2/ros2', 'tags': ['ROS2', 'Middleware', 'Robotics'], 'language': 'Python/C++'},
            {'name': 'ros2_control', 'category': 'ros_middleware', 'stars': '520', 'description': 'ROS2 control framework for robot hardware interfaces and controllers.', 'url': 'https://github.com/ros-controls/ros2_control', 'tags': ['ROS2', 'Control', 'Hardware'], 'language': 'C++'},
            {'name': 'foxglove/studio', 'category': 'ros_middleware', 'stars': '2.8k', 'description': 'Open-source visualization and debugging tool for robotics data.', 'url': 'https://github.com/foxglove/studio', 'tags': ['Visualization', 'ROS', 'Debugging'], 'language': 'TypeScript'},
            {'name': 'NVIDIA Isaac Sim', 'category': 'simulation', 'stars': '3.5k', 'description': "NVIDIA's high-fidelity robotics simulation platform built on Omniverse.", 'url': 'https://github.com/NVIDIA-Omniverse/IsaacSim', 'tags': ['Simulation', 'NVIDIA', 'Physics'], 'language': 'Python'},
            {'name': 'Nav2', 'category': 'slam_nav', 'stars': '2.1k', 'description': 'ROS2 Navigation Stack - complete navigation solution for mobile robots.', 'url': 'https://github.com/ros-planning/navigation2', 'tags': ['Navigation', 'ROS2', 'Path Planning'], 'language': 'C++'},
            {'name': 'Cartographer', 'category': 'slam_nav', 'stars': '6.8k', 'description': 'Real-time simultaneous localization and mapping (SLAM) across platforms.', 'url': 'https://github.com/cartographer-project/cartographer', 'tags': ['SLAM', 'Mapping', 'LiDAR'], 'language': 'C++'},
            {'name': 'LIO-SAM', 'category': 'slam_nav', 'stars': '2.4k', 'description': 'Tightly-coupled Lidar Inertial Odometry via Smoothing and Mapping.', 'url': 'https://github.com/TixiaoShan/LIO-SAM', 'tags': ['SLAM', 'LiDAR', 'IMU'], 'language': 'C++'},
            {'name': 'MoveIt 2', 'category': 'manipulation', 'stars': '1.1k', 'description': 'ROS2 motion planning framework for manipulation and mobile manipulation.', 'url': 'https://github.com/ros-planning/moveit2', 'tags': ['Manipulation', 'Motion Planning', 'ROS2'], 'language': 'C++'},
            {'name': 'Hello Robot Stretch', 'category': 'manipulation', 'stars': '380', 'description': 'Open-source mobile manipulator robot from Hello Robot.', 'url': 'https://github.com/hello-robot/stretch_ros', 'tags': ['Mobile Manipulator', 'ROS', 'Home Robotics'], 'language': 'Python'},
            {'name': 'PyTorch', 'category': 'ai_learning', 'stars': '82k', 'description': 'Open source machine learning framework.', 'url': 'https://github.com/pytorch/pytorch', 'tags': ['Deep Learning', 'PyTorch', 'ML'], 'language': 'Python/C++'},
            {'name': 'robosuite', 'category': 'ai_learning', 'stars': '1.8k', 'description': 'Simulation framework powered by MuJoCo for robot learning.', 'url': 'https://github.com/ARISE-Initiative/robosuite', 'tags': ['Simulation', 'RL', 'MuJoCo'], 'language': 'Python'},
            {'name': 'PX4', 'category': 'aerial', 'stars': '8.5k', 'description': 'Open source flight control software for drones and other unmanned vehicles.', 'url': 'https://github.com/PX4/PX4-Autopilot', 'tags': ['Flight Control', 'Drones', 'Autopilot'], 'language': 'C++'},
            {'name': 'ArduPilot', 'category': 'aerial', 'stars': '10.2k', 'description': 'Open-source autopilot system for multirotor, fixed-wing, and rovers.', 'url': 'https://github.com/ArduPilot/ardupilot', 'tags': ['Autopilot', 'Drones', 'UAV'], 'language': 'C++'},
        ]
        for p in projects:
            GitHubProject.objects.create(**p)
        self.stdout.write(f'Created {len(projects)} GitHub projects')

    def seed_roles(self):
        RolePath.objects.all().delete()
        roles = [
            {'name': 'CS & Software Engineer (Robotics)', 'slug': 'cs-software-robotics', 'description': 'Build the brain of robots. Focus on middleware, algorithms, software architecture, and system integration.', 'icon': 'code', 'skills': ['C++/Python', 'ROS2', 'Real-time Systems', 'Software Architecture', 'Linux'], 'color': 'cyan', 'difficulty': 'intermediate', 'job_titles': ['Robotics Software Engineer', 'ROS Developer', 'Autonomy Engineer', 'Robotics Systems Engineer'], 'salary_range': '$110K - $180K'},
            {'name': 'Computer Vision Engineer (Robotics)', 'slug': 'cv-robotics', 'description': 'Give robots eyes. Focus on perception, object detection, SLAM, and sensor fusion.', 'icon': 'eye', 'skills': ['OpenCV', 'PyTorch/TensorFlow', 'Camera Models', 'SLAM', 'Sensor Fusion'], 'color': 'purple', 'difficulty': 'advanced', 'job_titles': ['Perception Engineer', 'Computer Vision Engineer', 'SLAM Engineer', 'Robotics Perception Scientist'], 'salary_range': '$120K - $200K'},
            {'name': 'AI / Deep Learning Researcher', 'slug': 'ai-researcher', 'description': 'Push the boundaries of robot intelligence. Focus on RL, imitation learning, and foundation models.', 'icon': 'brain', 'skills': ['PyTorch', 'Reinforcement Learning', 'Transformers', 'Python', 'Math'], 'color': 'emerald', 'difficulty': 'advanced', 'job_titles': ['Robotics AI Researcher', 'ML Engineer (Robotics)', 'Research Scientist', 'Robot Learning Engineer'], 'salary_range': '$130K - $250K'},
            {'name': 'Electronics & Embedded Engineer', 'slug': 'electronics-robotics', 'description': 'Build the nervous system. Focus on microcontrollers, motor control, PCBs, and low-level programming.', 'icon': 'cpu', 'skills': ['C/C++', 'Embedded Linux', 'PCB Design', 'Motor Control', 'RTOS'], 'color': 'orange', 'difficulty': 'intermediate', 'job_titles': ['Embedded Systems Engineer', 'Hardware Engineer', 'FPGA Engineer', 'Robotics Electronics Engineer'], 'salary_range': '$100K - $170K'},
            {'name': 'Simulation & Digital Twin Engineer', 'slug': 'simulation-engineer', 'description': 'Build virtual worlds for robots. Focus on physics simulators, NVIDIA Isaac Sim, and synthetic data.', 'icon': 'box', 'skills': ['Isaac Sim/Gazebo', 'Python', '3D Modeling', 'Physics Engines', 'USD'], 'color': 'blue', 'difficulty': 'beginner', 'job_titles': ['Simulation Engineer', 'Digital Twin Engineer', 'Synthetic Data Engineer', 'Robotics Test Engineer'], 'salary_range': '$105K - $175K'},
            {'name': 'Mechatronics & Hardware Builder', 'slug': 'mechatronics-builder', 'description': 'Design and build physical robots. Focus on mechanics, 3D printing, actuators, and rapid prototyping.', 'icon': 'wrench', 'skills': ['CAD/3D Printing', 'Arduino/Raspberry Pi', 'Actuators', 'Mechanical Design', 'Rapid Prototyping'], 'color': 'red', 'difficulty': 'beginner', 'job_titles': ['Mechatronics Engineer', 'Robotics Technician', 'Mechanical Designer', 'Prototype Engineer'], 'salary_range': '$90K - $155K'},
        ]
        for r in roles:
            RolePath.objects.create(**r)
        self.stdout.write(f'Created {len(roles)} role paths')

    def seed_problems(self):
        Problem.objects.all().delete()
        problems_data = [
            # ROS2 Fundamentals
            {
                'title': 'ROS2 Pub/Sub Basics',
                'slug': 'ros2-pub-sub-basics',
                'description': 'Create a ROS2 publisher node that publishes sensor data at 10Hz and a subscriber node that logs the received messages. Understand QoS policies.',
                'difficulty': 'beginner',
                'xp_reward': 50,
                'hints': ['Use rclpy.create_publisher()', 'Set QoS depth to 10', 'Use a timer for 10Hz publishing'],
                'solution': 'Create a Python package with two nodes. Publisher uses create_publisher(String, "sensor_topic", 10) and a timer callback. Subscriber uses create_subscription with the same topic and QoS.',
                'resources': [{'title': 'ROS2 Docs - Topics', 'url': 'https://docs.ros.org/', 'type': 'docs'}],
                'estimated_minutes': 30,
                'topic_slugs': ['ros2-fundamentals'],
            },
            {
                'title': 'ROS2 Services & Actions',
                'slug': 'ros2-services-actions',
                'description': 'Implement a service server that computes Fibonacci numbers and an action server that moves a robot to a target pose with feedback.',
                'difficulty': 'easy',
                'xp_reward': 75,
                'hints': ['Define .srv and .action files', 'Use add_two_ints as service reference', 'Action server needs execute callback'],
                'solution': 'Create custom interfaces, build with colcon, implement service node with callback returning response, action server with goal callback and execute with feedback publishing.',
                'resources': [{'title': 'ROS2 Actions Tutorial', 'url': 'https://docs.ros.org/', 'type': 'tutorial'}],
                'estimated_minutes': 60,
                'topic_slugs': ['ros2-fundamentals'],
            },
            {
                'title': 'Multi-Node ROS2 Architecture',
                'slug': 'ros2-multi-node-architecture',
                'description': 'Design a 5-node system: sensor driver, filter, planner, controller, and viz. Use launch files and parameter files.',
                'difficulty': 'medium',
                'xp_reward': 100,
                'hints': ['Use composition for efficiency', 'Declare parameters with descriptors', 'Use launch_arguments for config'],
                'solution': 'Create a launch file that starts all 5 nodes. Use remapping for topic names. Load parameters from YAML. Use component containers for intra-process communication.',
                'resources': [{'title': 'ROS2 Launch Design', 'url': 'https://docs.ros.org/', 'type': 'docs'}],
                'estimated_minutes': 90,
                'topic_slugs': ['ros2-fundamentals'],
            },
            # SLAM
            {
                'title': '2D Occupancy Grid Mapping',
                'slug': '2d-occupancy-grid-mapping',
                'description': 'Implement a simple occupancy grid mapping algorithm from 2D LiDAR scans. Update cells using log-odds.',
                'difficulty': 'medium',
                'xp_reward': 100,
                'hints': ['Use Bresenham line algorithm for ray tracing', 'Log-odds update: l = l + log(p/(1-p))', 'Start with a small grid (100x100)'],
                'solution': 'For each scan ray, trace from robot pose to endpoint. Decrease occupancy along ray, increase at endpoint. Use log-odds to avoid saturation.',
                'resources': [{'title': 'Probabilistic Robotics Ch 9', 'url': 'https://docs.ros.org/', 'type': 'book'}],
                'estimated_minutes': 120,
                'topic_slugs': ['slam'],
            },
            {
                'title': 'Extended Kalman Filter SLAM',
                'slug': 'ekf-slam',
                'description': 'Implement EKF-SLAM for a robot with odometry and landmark observations in a simulated 2D environment.',
                'difficulty': 'hard',
                'xp_reward': 150,
                'hints': ['State vector: [x, y, theta, lx1, ly1, lx2, ly2, ...]', 'Use Jacobian of observation model', 'Data association is given'],
                'solution': 'Predict step uses motion model Jacobian. Update step uses observation Jacobian. Maintain covariance matrix. Handle new landmarks by expanding state.',
                'resources': [{'title': 'Cyrill Stachniss SLAM Course', 'url': 'https://www.youtube.com/@CyrillStachniss', 'type': 'video'}],
                'estimated_minutes': 180,
                'topic_slugs': ['slam', 'sensor-fusion'],
            },
            # Path Planning
            {
                'title': 'A* Path Planning',
                'slug': 'a-star-path-planning',
                'description': 'Implement A* search on a 2D grid map with obstacles. Compare with Dijkstra and measure path optimality.',
                'difficulty': 'easy',
                'xp_reward': 75,
                'hints': ['Use Euclidean distance as heuristic', 'Priority queue with (f_score, node)', 'Track came_from for path reconstruction'],
                'solution': 'Initialize open set with start. While open set not empty, pop lowest f_score. If goal, reconstruct path. For each neighbor, compute g_score and update if better.',
                'resources': [{'title': 'A* Tutorial', 'url': 'https://thecodingtrain.com/', 'type': 'video'}],
                'estimated_minutes': 45,
                'topic_slugs': ['path-planning'],
            },
            {
                'title': 'RRT* for Holonomic Robot',
                'slug': 'rrt-star-holonomic',
                'description': 'Implement RRT* to find collision-free paths in a cluttered environment. Rewire the tree to improve path cost.',
                'difficulty': 'medium',
                'xp_reward': 125,
                'hints': ['Sample random configs, steer toward nearest', 'Rewire within a ball radius', 'Use kd-tree for nearest neighbor efficiency'],
                'solution': 'Sample random point, find nearest node, steer with step size. Check collision. Add node. Find neighbors within radius. Rewire if path through new node is shorter.',
                'resources': [{'title': 'RRT* Paper', 'url': 'https://arxiv.org/', 'type': 'paper'}],
                'estimated_minutes': 150,
                'topic_slugs': ['path-planning'],
            },
            # Computer Vision
            {
                'title': 'Camera Calibration',
                'slug': 'camera-calibration',
                'description': 'Calibrate a pinhole camera using a chessboard pattern. Compute intrinsic matrix K and distortion coefficients.',
                'difficulty': 'easy',
                'xp_reward': 60,
                'hints': ['Use OpenCV findChessboardCorners()', 'Collect 10+ images at different poses', 'Use calibrateCamera()'],
                'solution': 'Detect corners in calibration images. Pass object points and image points to calibrateCamera. Extract K, D, R, T. Compute reprojection error.',
                'resources': [{'title': 'OpenCV Calibration', 'url': 'https://docs.opencv.org/', 'type': 'docs'}],
                'estimated_minutes': 45,
                'topic_slugs': ['computer-vision'],
            },
            {
                'title': 'Visual Odometry with OpenCV',
                'slug': 'visual-odometry-opencv',
                'description': 'Implement 2D visual odometry using feature matching (ORB) and essential matrix decomposition between consecutive frames.',
                'difficulty': 'medium',
                'xp_reward': 125,
                'hints': ['Detect ORB features', 'Match with BFMatcher + ratio test', 'Recover pose with recoverPose()'],
                'solution': 'Extract ORB features in both frames. Match with Hamming distance. Filter with Lowe ratio. Compute Essential matrix from calibrated points. Decompose to R, t. Scale with ground truth or IMU.',
                'resources': [{'title': 'Visual Odometry Tutorial', 'url': 'https://docs.opencv.org/', 'type': 'tutorial'}],
                'estimated_minutes': 120,
                'topic_slugs': ['computer-vision', 'slam'],
            },
            # Deep Learning
            {
                'title': 'Train a Custom Object Detector',
                'slug': 'train-custom-object-detector',
                'description': 'Train YOLOv8 on a custom robotics dataset (e.g., bolts, gears). Evaluate mAP@0.5 and export to ONNX.',
                'difficulty': 'easy',
                'xp_reward': 75,
                'hints': ['Use Roboflow for annotation', 'Start with YOLOv8n pretrained', 'Use Ultralytics API'],
                'solution': 'Prepare dataset in YOLO format. Train with model.train(data="data.yaml", epochs=50). Validate. Export to ONNX for deployment.',
                'resources': [{'title': 'Ultralytics Docs', 'url': 'https://docs.ultralytics.com/', 'type': 'docs'}],
                'estimated_minutes': 90,
                'topic_slugs': ['deep-learning', 'computer-vision'],
            },
            {
                'title': 'Semantic Segmentation for Navigation',
                'slug': 'semantic-segmentation-navigation',
                'description': 'Fine-tune a DeepLabV3+ model on a robotics navigation dataset to segment traversable terrain vs obstacles.',
                'difficulty': 'medium',
                'xp_reward': 125,
                'hints': ['Use torchvision.models.segmentation', 'Apply data augmentation (random crop, flip)', 'Use CrossEntropyLoss with class weights'],
                'solution': 'Load pretrained DeepLabV3+. Replace classifier head for num_classes. Train with augmentations. Evaluate IoU per class. Visualize segmentation masks.',
                'resources': [{'title': 'PyTorch Segmentation', 'url': 'https://pytorch.org/', 'type': 'docs'}],
                'estimated_minutes': 150,
                'topic_slugs': ['deep-learning', 'computer-vision'],
            },
            # Reinforcement Learning
            {
                'title': 'DQN for CartPole',
                'slug': 'dqn-cartpole',
                'description': 'Implement Deep Q-Network from scratch to solve CartPole-v1. Plot learning curve and epsilon decay.',
                'difficulty': 'easy',
                'xp_reward': 75,
                'hints': ['Use experience replay buffer', 'Target network updates every N steps', 'Epsilon-greedy with decay'],
                'solution': 'Define Q-network (MLP). Implement replay buffer. Sample batches, compute TD target with target network. Update every 4 steps. Copy target network every 1000 steps.',
                'resources': [{'title': 'DQN Paper', 'url': 'https://deepmind.com/', 'type': 'paper'}],
                'estimated_minutes': 90,
                'topic_slugs': ['reinforcement-learning'],
            },
            {
                'title': 'PPO for Robotic Arm Reaching',
                'slug': 'ppo-robot-arm-reaching',
                'description': 'Train a PPO agent in PyTorch to control a 2-DOF arm to reach random targets in MuJoCo/robosuite.',
                'difficulty': 'hard',
                'xp_reward': 175,
                'hints': ['Use Stable-Baselines3 or implement PPO', 'Design dense reward: -distance to target', 'Normalize observations and returns'],
                'solution': 'Set up robosuite reaching environment. Implement PPO with clipped surrogate objective. Collect rollouts, compute advantages with GAE. Update policy and value networks.',
                'resources': [{'title': 'Stable Baselines3', 'url': 'https://stable-baselines3.readthedocs.io/', 'type': 'docs'}],
                'estimated_minutes': 240,
                'topic_slugs': ['reinforcement-learning', 'kinematics'],
            },
            # Kinematics
            {
                'title': '2R Manipulator Forward Kinematics',
                'slug': '2r-manipulator-fk',
                'description': 'Derive and implement forward kinematics for a 2-link planar manipulator. Visualize reachable workspace.',
                'difficulty': 'beginner',
                'xp_reward': 40,
                'hints': ['Use DH parameters or direct trigonometry', 'x = l1*cos(q1) + l2*cos(q1+q2)', 'Sample joint angles to plot workspace'],
                'solution': 'Implement FK equations. Create a grid of joint angles. Compute end-effector positions. Plot with matplotlib. Show workspace boundary.',
                'resources': [{'title': 'Modern Robotics Ch 4', 'url': 'https://modernrobotics.org/', 'type': 'book'}],
                'estimated_minutes': 30,
                'topic_slugs': ['kinematics'],
            },
            {
                'title': 'Numerical Inverse Kinematics',
                'slug': 'numerical-inverse-kinematics',
                'description': 'Implement Jacobian pseudoinverse method for iterative IK of a 6-DOF arm. Handle singularities.',
                'difficulty': 'medium',
                'xp_reward': 125,
                'hints': ['Compute Jacobian J analytically', 'Update: dq = alpha * J^T * (J*J^T)^-1 * dx', 'Add damping near singularities'],
                'solution': 'Compute analytical Jacobian. Iterate: compute end-effector error, compute damped pseudoinverse, update joints. Check convergence. Handle joint limits.',
                'resources': [{'title': 'Jacobian IK Tutorial', 'url': 'https://modernrobotics.org/', 'type': 'tutorial'}],
                'estimated_minutes': 120,
                'topic_slugs': ['kinematics'],
            },
            # Dynamics & Control
            {
                'title': 'PID Controller for Wheeled Robot',
                'slug': 'pid-wheeled-robot',
                'description': 'Design and tune a PID controller for trajectory tracking of a differential drive robot. Compare P, PI, PID.',
                'difficulty': 'easy',
                'xp_reward': 60,
                'hints': ['Use cross-track error for steering', 'Start with P=1, I=0, D=0', 'Use Ziegler-Nichols for initial tuning'],
                'solution': 'Compute cross-track error from desired path. PID output adjusts angular velocity. Test with sinusoidal path. Plot error over time.',
                'resources': [{'title': 'PID Tuning Guide', 'url': 'https://docs.ros.org/', 'type': 'docs'}],
                'estimated_minutes': 60,
                'topic_slugs': ['dynamics-control'],
            },
            {
                'title': 'MPC for Quadrotor Position Control',
                'slug': 'mpc-quadrotor-position',
                'description': 'Implement a linear MPC for quadrotor position tracking using CasADi. Handle input constraints.',
                'difficulty': 'expert',
                'xp_reward': 200,
                'hints': ['Linearize dynamics around hover', 'Formulate as QP with prediction horizon N=20', 'Use CasADi opti interface'],
                'solution': 'Discretize linearized quadrotor model. Set up optimization with state and input constraints. Solve receding horizon. Apply first input.',
                'resources': [{'title': 'CasADi MPC Examples', 'url': 'https://web.casadi.org/', 'type': 'docs'}],
                'estimated_minutes': 300,
                'topic_slugs': ['dynamics-control', 'drone-autonomy'],
            },
            # Sensor Fusion
            {
                'title': '1D Kalman Filter',
                'slug': '1d-kalman-filter',
                'description': 'Implement a 1D Kalman filter to estimate position from noisy GPS and velocity sensor.',
                'difficulty': 'easy',
                'xp_reward': 60,
                'hints': ['State: [position, velocity]', 'Prediction: x = F*x + B*u', 'Update: K = P*H^T * (H*P*H^T + R)^-1'],
                'solution': 'Define F, H, Q, R matrices. Predict step propagates state and covariance. Update step computes Kalman gain and corrects state.',
                'resources': [{'title': 'Kalman Filter Tutorial', 'url': 'https://www.kalmanfilter.net/', 'type': 'tutorial'}],
                'estimated_minutes': 45,
                'topic_slugs': ['sensor-fusion'],
            },
            {
                'title': 'Particle Filter for Localization',
                'slug': 'particle-filter-localization',
                'description': 'Implement Monte Carlo Localization (MCL) for a robot in a known 2D occupancy grid.',
                'difficulty': 'medium',
                'xp_reward': 125,
                'hints': ['Sample particles from motion model', 'Weight by likelihood of scan given map', 'Resample with systematic resampling'],
                'solution': 'Initialize particles uniformly. Motion update samples from odometry model. Sensor update weights particles by ray-casting likelihood. Resample. Estimate pose by cluster mean.',
                'resources': [{'title': 'Probabilistic Robotics Ch 8', 'url': 'https://docs.ros.org/', 'type': 'book'}],
                'estimated_minutes': 150,
                'topic_slugs': ['sensor-fusion', 'slam'],
            },
            # Simulation
            {
                'title': 'Gazebo World with Sensors',
                'slug': 'gazebo-world-sensors',
                'description': 'Build a custom Gazebo world with a differential drive robot, LiDAR, and camera. Publish sensor data to ROS2 topics.',
                'difficulty': 'easy',
                'xp_reward': 50,
                'hints': ['Write SDF for robot and world', 'Use ray sensor for LiDAR', 'Use camera plugin for RGB'],
                'solution': 'Create SDF world file with obstacles. Define robot with chassis, wheels, LiDAR, camera. Launch with ros_gz_bridge to publish topics. Visualize in RViz2.',
                'resources': [{'title': 'Gazebo Tutorials', 'url': 'https://gazebosim.org/', 'type': 'docs'}],
                'estimated_minutes': 60,
                'topic_slugs': ['simulation', 'ros2-fundamentals'],
            },
            # Embedded
            {
                'title': 'PWM Motor Control with Arduino',
                'slug': 'pwm-motor-control-arduino',
                'description': 'Control a DC motor with PWM using Arduino. Implement simple speed profiles (trapezoidal).',
                'difficulty': 'beginner',
                'xp_reward': 40,
                'hints': ['Use analogWrite() for PWM', 'Use H-bridge driver (L298N)', 'Ramp speed gradually for smooth motion'],
                'solution': 'Wire H-bridge to Arduino. Write analogWrite to enable pin for speed. Control direction with digital pins. Implement ramp up, constant, ramp down.',
                'resources': [{'title': 'Arduino Motor Control', 'url': 'https://arduino.cc/', 'type': 'docs'}],
                'estimated_minutes': 45,
                'topic_slugs': ['embedded-systems'],
            },
            # Drone
            {
                'title': 'PX4 Offboard Position Control',
                'slug': 'px4-offboard-position',
                'description': 'Write a ROS2 node that commands a PX4 SITL drone to fly a square trajectory using offboard mode.',
                'difficulty': 'medium',
                'xp_reward': 100,
                'hints': ['Use px4_msgs for VehicleCommand', 'Switch to offboard mode after setpoint stream', 'Arm and takeoff before trajectory'],
                'solution': 'Stream position setpoints at 10Hz. Send VehicleCommand to arm and switch to offboard. Command 4 waypoints in a square. Land at origin.',
                'resources': [{'title': 'PX4 Offboard Guide', 'url': 'https://docs.px4.io/', 'type': 'docs'}],
                'estimated_minutes': 120,
                'topic_slugs': ['drone-autonomy', 'ros2-fundamentals'],
            },
        ]

        topic_map = {t.slug: t for t in Topic.objects.all()}
        for p_data in problems_data:
            topic_slugs = p_data.pop('topic_slugs', [])
            p = Problem.objects.create(**p_data)
            for slug in topic_slugs:
                if slug in topic_map:
                    p.topics.add(topic_map[slug])

        self.stdout.write(f'Created {len(problems_data)} problems')

    def seed_study_plans(self):
        StudyPlan.objects.all().delete()
        StudyPlanItem.objects.all().delete()

        plans = [
            {
                'name': 'ROS2 Mastery Path',
                'slug': 'ros2-mastery',
                'description': 'Go from zero to hero in ROS2. Covers nodes, topics, services, actions, launch files, and real robot deployment.',
                'icon': 'bot',
                'color': 'cyan',
                'difficulty': 'beginner',
                'estimated_weeks': 3,
                'items': [
                    ('ros2-pub-sub-basics', 1, 1),
                    ('ros2-services-actions', 1, 3),
                    ('gazebo-world-sensors', 1, 5),
                    ('ros2-multi-node-architecture', 2, 2),
                    ('px4-offboard-position', 2, 5),
                    ('2d-occupancy-grid-mapping', 3, 2),
                ],
            },
            {
                'name': 'Perception Engineer Track',
                'slug': 'perception-engineer',
                'description': 'Master computer vision and deep learning for robotics. From camera models to semantic segmentation.',
                'icon': 'eye',
                'color': 'purple',
                'difficulty': 'intermediate',
                'estimated_weeks': 4,
                'items': [
                    ('camera-calibration', 1, 1),
                    ('train-custom-object-detector', 1, 3),
                    ('visual-odometry-opencv', 2, 2),
                    ('semantic-segmentation-navigation', 2, 5),
                    ('1d-kalman-filter', 3, 2),
                    ('particle-filter-localization', 3, 5),
                    ('ekf-slam', 4, 2),
                ],
            },
            {
                'name': 'Autonomy & Control Track',
                'slug': 'autonomy-control',
                'description': 'Deep dive into path planning, control theory, and reinforcement learning for autonomous systems.',
                'icon': 'cpu',
                'color': 'orange',
                'difficulty': 'advanced',
                'estimated_weeks': 5,
                'items': [
                    ('a-star-path-planning', 1, 1),
                    ('rrt-star-holonomic', 1, 3),
                    ('pid-wheeled-robot', 2, 2),
                    ('2r-manipulator-fk', 2, 4),
                    ('numerical-inverse-kinematics', 3, 2),
                    ('dqn-cartpole', 3, 5),
                    ('ppo-robot-arm-reaching', 4, 3),
                    ('mpc-quadrotor-position', 5, 2),
                ],
            },
        ]

        for plan_data in plans:
            items = plan_data.pop('items')
            plan = StudyPlan.objects.create(**plan_data)
            for slug, week, day in items:
                try:
                    problem = Problem.objects.get(slug=slug)
                    StudyPlanItem.objects.create(study_plan=plan, problem=problem, week_number=week, day_number=day)
                except Problem.DoesNotExist:
                    pass

        self.stdout.write(f'Created {len(plans)} study plans')

    def seed_avatars(self):
        Avatar.objects.all().delete()
        avatars = [
            {'name': 'Default Bot', 'slug': 'default-bot', 'style': 'robot', 'color_primary': '#00f0ff', 'color_secondary': '#b829f7', 'svg_data': '🤖', 'unlock_xp': 0, 'unlock_level': 1, 'is_default': True},
            {'name': 'Cyber Ninja', 'slug': 'cyber-ninja', 'style': 'ninja', 'color_primary': '#ff4757', 'color_secondary': '#2f3542', 'svg_data': '🥷', 'unlock_xp': 200, 'unlock_level': 1, 'is_default': False},
            {'name': 'Space Explorer', 'slug': 'space-explorer', 'style': 'astronaut', 'color_primary': '#3742fa', 'color_secondary': '#ffffff', 'svg_data': '👨‍🚀', 'unlock_xp': 500, 'unlock_level': 2, 'is_default': False},
            {'name': 'Quantum Scholar', 'slug': 'quantum-scholar', 'style': 'scientist', 'color_primary': '#b829f7', 'color_secondary': '#ffd700', 'svg_data': '👩‍🔬', 'unlock_xp': 1000, 'unlock_level': 3, 'is_default': False},
            {'name': 'Mech Warrior', 'slug': 'mech-warrior', 'style': 'mecha', 'color_primary': '#ff9f43', 'color_secondary': '#2f3542', 'svg_data': '🦾', 'unlock_xp': 2000, 'unlock_level': 5, 'is_default': False},
            {'name': 'Drone Pilot', 'slug': 'drone-pilot', 'style': 'pilot', 'color_primary': '#00ff88', 'color_secondary': '#00f0ff', 'svg_data': '🚁', 'unlock_xp': 3000, 'unlock_level': 7, 'is_default': False},
            {'name': 'AI Overlord', 'slug': 'ai-overlord', 'style': 'ai', 'color_primary': '#ff4757', 'color_secondary': '#ffd700', 'svg_data': '🧠', 'unlock_xp': 5000, 'unlock_level': 10, 'is_default': False},
            {'name': 'Vision Master', 'slug': 'vision-master', 'style': 'cv', 'color_primary': '#b829f7', 'color_secondary': '#00f0ff', 'svg_data': '👁️', 'unlock_xp': 4000, 'unlock_level': 8, 'is_default': False},
        ]
        for a in avatars:
            Avatar.objects.create(**a)
        self.stdout.write(f'Created {len(avatars)} avatars')

    def seed_skill_trees(self):
        SkillNode.objects.all().delete()
        UserSkillNode.objects.all().delete()

        # Get roles
        roles = {r.slug: r for r in RolePath.objects.all()}
        channels = {c.name: c for c in YouTubeChannel.objects.all()}
        projects = {p.name: p for p in GitHubProject.objects.all()}
        problems = {p.slug: p for p in Problem.objects.all()}
        quests = {q.name: q for q in Quest.objects.all()}

        trees = [
            {
                'role_slug': 'cs-software-robotics',
                'nodes': [
                    {'name': 'Linux & CLI Basics', 'slug': 'linux-cli', 'node_type': 'root', 'x': 0, 'y': 0, 'color': 'cyan', 'xp': 25},
                    {'name': 'Python for Robotics', 'slug': 'python-robotics', 'node_type': 'skill', 'x': -2, 'y': 1, 'color': 'cyan', 'xp': 50},
                    {'name': 'C++ Fundamentals', 'slug': 'cpp-fundamentals', 'node_type': 'skill', 'x': 2, 'y': 1, 'color': 'cyan', 'xp': 50},
                    {'name': 'ROS2 Basics', 'slug': 'ros2-basics-node', 'node_type': 'skill', 'x': 0, 'y': 2, 'color': 'cyan', 'xp': 75, 'prereq_slugs': ['linux-cli']},
                    {'name': 'ROS2 Pub/Sub', 'slug': 'ros2-pub-sub-node', 'node_type': 'micro_topic', 'x': -1, 'y': 3, 'color': 'cyan', 'xp': 50, 'prereq_slugs': ['ros2-basics-node'], 'problem_slugs': ['ros2-pub-sub-basics']},
                    {'name': 'ROS2 Services', 'slug': 'ros2-services-node', 'node_type': 'micro_topic', 'x': 1, 'y': 3, 'color': 'cyan', 'xp': 50, 'prereq_slugs': ['ros2-basics-node'], 'problem_slugs': ['ros2-services-actions']},
                    {'name': 'Gazebo Simulation', 'slug': 'gazebo-sim-node', 'node_type': 'skill', 'x': -2, 'y': 4, 'color': 'cyan', 'xp': 75, 'prereq_slugs': ['ros2-pub-sub-node']},
                    {'name': 'Multi-Node Architecture', 'slug': 'multi-node-arch', 'node_type': 'quest_gate', 'x': 0, 'y': 5, 'color': 'cyan', 'xp': 100, 'prereq_slugs': ['ros2-services-node', 'gazebo-sim-node'], 'problem_slugs': ['ros2-multi-node-architecture']},
                ]
            },
            {
                'role_slug': 'cv-robotics',
                'nodes': [
                    {'name': 'Linear Algebra Review', 'slug': 'linalg-review', 'node_type': 'root', 'x': 0, 'y': 0, 'color': 'purple', 'xp': 25},
                    {'name': 'Camera Models', 'slug': 'camera-models', 'node_type': 'skill', 'x': -1, 'y': 1, 'color': 'purple', 'xp': 50, 'prereq_slugs': ['linalg-review']},
                    {'name': 'OpenCV Basics', 'slug': 'opencv-basics', 'node_type': 'skill', 'x': 1, 'y': 1, 'color': 'purple', 'xp': 50, 'prereq_slugs': ['linalg-review']},
                    {'name': 'Object Detection', 'slug': 'object-detection-node', 'node_type': 'micro_topic', 'x': 0, 'y': 2, 'color': 'purple', 'xp': 75, 'prereq_slugs': ['camera-models', 'opencv-basics'], 'problem_slugs': ['train-custom-object-detector']},
                    {'name': 'Semantic Segmentation', 'slug': 'semantic-seg-node', 'node_type': 'micro_topic', 'x': -1, 'y': 3, 'color': 'purple', 'xp': 100, 'prereq_slugs': ['object-detection-node'], 'problem_slugs': ['semantic-segmentation-navigation']},
                    {'name': 'Visual Odometry', 'slug': 'vo-node', 'node_type': 'skill', 'x': 1, 'y': 3, 'color': 'purple', 'xp': 100, 'prereq_slugs': ['object-detection-node'], 'problem_slugs': ['visual-odometry-opencv']},
                    {'name': 'SLAM Mastery', 'slug': 'slam-mastery', 'node_type': 'quest_gate', 'x': 0, 'y': 4, 'color': 'purple', 'xp': 150, 'prereq_slugs': ['semantic-seg-node', 'vo-node'], 'problem_slugs': ['ekf-slam']},
                ]
            },
            {
                'role_slug': 'ai-researcher',
                'nodes': [
                    {'name': 'Calculus & Probability', 'slug': 'calc-prob', 'node_type': 'root', 'x': 0, 'y': 0, 'color': 'emerald', 'xp': 25},
                    {'name': 'PyTorch Basics', 'slug': 'pytorch-basics', 'node_type': 'skill', 'x': -1, 'y': 1, 'color': 'emerald', 'xp': 50, 'prereq_slugs': ['calc-prob']},
                    {'name': 'Neural Networks', 'slug': 'nn-basics', 'node_type': 'skill', 'x': 1, 'y': 1, 'color': 'emerald', 'xp': 50, 'prereq_slugs': ['calc-prob']},
                    {'name': 'CNN for Vision', 'slug': 'cnn-vision', 'node_type': 'micro_topic', 'x': 0, 'y': 2, 'color': 'emerald', 'xp': 75, 'prereq_slugs': ['pytorch-basics', 'nn-basics']},
                    {'name': 'DQN', 'slug': 'dqn-node', 'node_type': 'micro_topic', 'x': -1, 'y': 3, 'color': 'emerald', 'xp': 75, 'prereq_slugs': ['cnn-vision'], 'problem_slugs': ['dqn-cartpole']},
                    {'name': 'Policy Gradients', 'slug': 'policy-grad', 'node_type': 'micro_topic', 'x': 1, 'y': 3, 'color': 'emerald', 'xp': 100, 'prereq_slugs': ['cnn-vision'], 'problem_slugs': ['ppo-robot-arm-reaching']},
                    {'name': 'Sim-to-Real', 'slug': 'sim-to-real-node', 'node_type': 'quest_gate', 'x': 0, 'y': 4, 'color': 'emerald', 'xp': 200, 'prereq_slugs': ['dqn-node', 'policy-grad']},
                ]
            },
            {
                'role_slug': 'electronics-robotics',
                'nodes': [
                    {'name': 'Embedded C', 'slug': 'embedded-c', 'node_type': 'root', 'x': 0, 'y': 0, 'color': 'orange', 'xp': 25},
                    {'name': 'Microcontrollers', 'slug': 'microcontrollers', 'node_type': 'skill', 'x': -1, 'y': 1, 'color': 'orange', 'xp': 50, 'prereq_slugs': ['embedded-c']},
                    {'name': 'Motor Drivers', 'slug': 'motor-drivers', 'node_type': 'skill', 'x': 1, 'y': 1, 'color': 'orange', 'xp': 50, 'prereq_slugs': ['embedded-c'], 'problem_slugs': ['pwm-motor-control-arduino']},
                    {'name': 'PID Control', 'slug': 'pid-control-node', 'node_type': 'micro_topic', 'x': 0, 'y': 2, 'color': 'orange', 'xp': 75, 'prereq_slugs': ['microcontrollers', 'motor-drivers'], 'problem_slugs': ['pid-wheeled-robot']},
                    {'name': 'RTOS', 'slug': 'rtos-node', 'node_type': 'skill', 'x': -1, 'y': 3, 'color': 'orange', 'xp': 75, 'prereq_slugs': ['pid-control-node']},
                    {'name': 'PCB Design', 'slug': 'pcb-design', 'node_type': 'skill', 'x': 1, 'y': 3, 'color': 'orange', 'xp': 75, 'prereq_slugs': ['pid-control-node']},
                ]
            },
            {
                'role_slug': 'simulation-engineer',
                'nodes': [
                    {'name': '3D Math Basics', 'slug': '3d-math', 'node_type': 'root', 'x': 0, 'y': 0, 'color': 'blue', 'xp': 25},
                    {'name': 'Gazebo Classic', 'slug': 'gazebo-classic', 'node_type': 'skill', 'x': -1, 'y': 1, 'color': 'blue', 'xp': 50, 'prereq_slugs': ['3d-math']},
                    {'name': 'URDF & SDFormat', 'slug': 'urdf-sdf', 'node_type': 'skill', 'x': 1, 'y': 1, 'color': 'blue', 'xp': 50, 'prereq_slugs': ['3d-math']},
                    {'name': 'Isaac Sim', 'slug': 'isaac-sim-node', 'node_type': 'skill', 'x': 0, 'y': 2, 'color': 'blue', 'xp': 100, 'prereq_slugs': ['gazebo-classic', 'urdf-sdf']},
                    {'name': 'Synthetic Data', 'slug': 'synthetic-data', 'node_type': 'micro_topic', 'x': -1, 'y': 3, 'color': 'blue', 'xp': 75, 'prereq_slugs': ['isaac-sim-node']},
                    {'name': 'Sim-to-Real Pipeline', 'slug': 'sim-pipeline', 'node_type': 'quest_gate', 'x': 1, 'y': 3, 'color': 'blue', 'xp': 150, 'prereq_slugs': ['isaac-sim-node']},
                ]
            },
            {
                'role_slug': 'mechatronics-builder',
                'nodes': [
                    {'name': 'CAD Basics', 'slug': 'cad-basics', 'node_type': 'root', 'x': 0, 'y': 0, 'color': 'red', 'xp': 25},
                    {'name': '3D Printing', 'slug': '3d-printing', 'node_type': 'skill', 'x': -1, 'y': 1, 'color': 'red', 'xp': 50, 'prereq_slugs': ['cad-basics']},
                    {'name': 'Arduino', 'slug': 'arduino-node', 'node_type': 'skill', 'x': 1, 'y': 1, 'color': 'red', 'xp': 50, 'prereq_slugs': ['cad-basics']},
                    {'name': 'Raspberry Pi', 'slug': 'rpi-node', 'node_type': 'skill', 'x': 0, 'y': 2, 'color': 'red', 'xp': 75, 'prereq_slugs': ['3d-printing', 'arduino-node']},
                    {'name': 'Actuators & Sensors', 'slug': 'actuators-sensors', 'node_type': 'micro_topic', 'x': -1, 'y': 3, 'color': 'red', 'xp': 75, 'prereq_slugs': ['rpi-node']},
                    {'name': 'Build Complete Robot', 'slug': 'build-robot-node', 'node_type': 'quest_gate', 'x': 1, 'y': 3, 'color': 'red', 'xp': 150, 'prereq_slugs': ['rpi-node']},
                ]
            },
        ]

        for tree in trees:
            role = roles.get(tree['role_slug'])
            if not role:
                continue
            node_map = {}
            for n_data in tree['nodes']:
                prereq_slugs = n_data.pop('prereq_slugs', [])
                problem_slugs = n_data.pop('problem_slugs', [])
                quest_slugs = n_data.pop('quest_slugs', [])
                node = SkillNode.objects.create(
                    name=n_data['name'],
                    slug=f"{role.slug}-{n_data['slug']}",
                    description=f"Learn {n_data['name']} as part of the {role.name} path.",
                    node_type=n_data.get('node_type', 'skill'),
                    role_path=role,
                    x_position=n_data.get('x', 0),
                    y_position=n_data.get('y', 0),
                    color=n_data.get('color', 'cyan'),
                    xp_reward=n_data.get('xp', 25),
                )
                node_map[n_data['slug']] = node
                for ps in problem_slugs:
                    if ps in problems:
                        node.linked_problems.add(problems[ps])

            # Link prerequisites
            for n_data in tree['nodes']:
                prereq_slugs = n_data.get('prereq_slugs', [])
                node = node_map.get(n_data['slug'])
                if node and prereq_slugs:
                    for prereq_slug in prereq_slugs:
                        prereq_node = node_map.get(prereq_slug)
                        if prereq_node:
                            node.prerequisites.add(prereq_node)

        self.stdout.write('Created skill trees for 6 roles')

    def seed_badges(self):
        Badge.objects.all().delete()
        badges = [
            {'name': 'First Steps', 'description': 'Select your first role path.', 'icon': 'footprints', 'color': 'green', 'condition': 'Select a role', 'xp_reward': 50},
            {'name': 'YouTube Explorer', 'description': 'Visit 5 YouTube channels.', 'icon': 'play', 'color': 'red', 'condition': 'Visit 5 channels', 'xp_reward': 100},
            {'name': 'Open Source Contributor', 'description': 'Visit 5 GitHub projects.', 'icon': 'github', 'color': 'gray', 'condition': 'Visit 5 projects', 'xp_reward': 100},
            {'name': 'ROS Master', 'description': 'Explore all ROS-related channels and projects.', 'icon': 'bot', 'color': 'cyan', 'condition': 'Visit all ROS resources', 'xp_reward': 200},
            {'name': 'Problem Solver', 'description': 'Solve your first study problem.', 'icon': 'check-circle', 'color': 'emerald', 'condition': 'Solve 1 problem', 'xp_reward': 75},
            {'name': 'Dedicated Student', 'description': 'Solve 10 problems.', 'icon': 'book-open', 'color': 'blue', 'condition': 'Solve 10 problems', 'xp_reward': 250},
            {'name': 'Study Plan Graduate', 'description': 'Complete all problems in a study plan.', 'icon': 'graduation-cap', 'color': 'purple', 'condition': 'Complete 1 study plan', 'xp_reward': 500},
            {'name': 'Daily Warrior', 'description': 'Complete 7 daily challenges in a row.', 'icon': 'calendar', 'color': 'orange', 'condition': '7 daily challenges', 'xp_reward': 300},
            {'name': 'Streak Keeper', 'description': 'Maintain a 7-day study streak.', 'icon': 'flame', 'color': 'red', 'condition': '7-day streak', 'xp_reward': 200},
            {'name': 'Level 5 Legend', 'description': 'Reach level 5.', 'icon': 'crown', 'color': 'gold', 'condition': 'Reach level 5', 'xp_reward': 500},
            {'name': 'Discussion Starter', 'description': 'Post your first discussion.', 'icon': 'message-circle', 'color': 'pink', 'condition': 'Post 1 discussion', 'xp_reward': 50},
            {'name': 'Deep Thinker', 'description': 'Spend 10 hours in study sessions.', 'icon': 'clock', 'color': 'indigo', 'condition': '10 study hours', 'xp_reward': 300},
        ]
        for b in badges:
            Badge.objects.create(**b)
        self.stdout.write(f'Created {len(badges)} badges')

    def seed_quests(self):
        Quest.objects.all().delete()
        quests = [
            {
                'name': 'ROS2 Beginner Journey',
                'description': 'Learn the fundamentals of ROS2 by watching Articulated Robotics tutorials and setting up your first workspace.',
                'xp_reward': 200,
                'steps': ['Watch "ROS2 Basics" playlist from Articulated Robotics', 'Install ROS2 Humble on Ubuntu 22.04', 'Create your first package and node', 'Run turtlesim and control it programmatically'],
                'difficulty': 'beginner',
                'estimated_hours': 8,
            },
            {
                'name': 'SLAM Explorer',
                'description': 'Understand SLAM by studying Cyrill Stachniss lectures and running Cartographer on a dataset.',
                'xp_reward': 300,
                'steps': ['Watch SLAM lecture series by Cyrill Stachniss', 'Clone and build Cartographer', 'Run Cartographer on the Deutsches Museum 2D dataset', 'Visualize the generated map in RViz'],
                'difficulty': 'intermediate',
                'estimated_hours': 12,
            },
            {
                'name': 'Vision Perception Builder',
                'description': 'Build an object detection pipeline using Roboflow and OpenCV for a robotics perception task.',
                'xp_reward': 250,
                'steps': ['Follow Roboflow\'s "Train YOLOv8" tutorial', 'Collect and annotate 100 images of your target object', 'Train a custom model and export to ONNX', 'Write a Python script to run inference on a webcam feed'],
                'difficulty': 'intermediate',
                'estimated_hours': 10,
            },
            {
                'name': 'Sim-to-Real Starter',
                'description': 'Create a robot simulation in NVIDIA Isaac Sim and transfer a simple policy to a real or mock robot.',
                'xp_reward': 400,
                'steps': ['Install NVIDIA Isaac Sim', 'Follow the "Hello World" robot tutorial', 'Set up a simple reinforcement learning environment', 'Train a policy and evaluate in simulation'],
                'difficulty': 'advanced',
                'estimated_hours': 20,
            },
            {
                'name': 'Drone Autonomy Pilot',
                'description': 'Set up a PX4 SITL simulation and write a ROS2 node to command a drone to takeoff and land.',
                'xp_reward': 350,
                'steps': ['Install PX4 SITL and QGroundControl', 'Set up ROS2 bridge for PX4', 'Write a Python node to arm the drone', 'Command takeoff, hover for 10s, then land'],
                'difficulty': 'intermediate',
                'estimated_hours': 15,
            },
            {
                'name': 'Build a Mini Robot',
                'description': 'Follow James Bruton\'s style to 3D print and program a simple wheeled robot.',
                'xp_reward': 300,
                'steps': ['Design or download a simple robot chassis', '3D print the parts and assemble', 'Wire motors and Arduino/Raspberry Pi', 'Write code to drive the robot with keyboard input'],
                'difficulty': 'beginner',
                'estimated_hours': 16,
            },
        ]
        for q in quests:
            Quest.objects.create(**q)
        self.stdout.write(f'Created {len(quests)} quests')

    def seed_daily_challenges(self):
        DailyChallenge.objects.all().delete()
        problems = list(Problem.objects.all())
        if not problems:
            return
        import random
        for i in range(30):
            d = date.today() - timezone.timedelta(days=i)
            DailyChallenge.objects.create(date=d, problem=random.choice(problems), bonus_xp=25)
        self.stdout.write('Created 30 daily challenges')

    # Commerce seed data (top robotics parts)
    parts_data = [
        {'sku': 'DC-MOTOR-12V', 'name': 'DC Motor 12V 100RPM', 'description': 'Standard brushed DC motor for robotics.', 'cost_price': '4.50', 'sell_price': '7.50', 'stock_qty': 100, 'supplier_fallback': 'https://www.aliexpress.com/w/wholesale-dc-motor-12v.html'},
        {'sku': 'SERVO-MG90S', 'name': 'MG90S Metal Gear Servo', 'description': '9g micro servo with metal gears.', 'cost_price': '2.80', 'sell_price': '5.00', 'stock_qty': 200, 'supplier_fallback': 'https://www.aliexpress.com/w/wholesale-mg90s-servo.html'},
        {'sku': 'BAT-18650-2600', 'name': '18650 Li-ion Battery 2600mAh', 'description': 'High capacity rechargeable cell.', 'cost_price': '3.20', 'sell_price': '5.50', 'stock_qty': 150, 'supplier_fallback': 'https://www.aliexpress.com/w/wholesale-18650-battery.html'},
        {'sku': 'L298N-MOTOR-DRIVER', 'name': 'L298N Dual H-Bridge Driver', 'description': 'Motor driver module for 2 DC motors.', 'cost_price': '2.00', 'sell_price': '4.00', 'stock_qty': 80, 'supplier_fallback': 'https://www.aliexpress.com/w/wholesale-l298n.html'},
        {'sku': 'HC-SR04-ULTRASONIC', 'name': 'HC-SR04 Ultrasonic Sensor', 'description': 'Distance measurement sensor.', 'cost_price': '1.20', 'sell_price': '2.50', 'stock_qty': 300, 'supplier_fallback': 'https://www.aliexpress.com/w/wholesale-hc-sr04.html'},
        {'sku': 'ESP32-WROOM', 'name': 'ESP32-WROOM-32 Dev Board', 'description': 'WiFi + Bluetooth MCU.', 'cost_price': '4.00', 'sell_price': '7.00', 'stock_qty': 60, 'supplier_fallback': 'https://www.aliexpress.com/w/wholesale-esp32.html'},
        {'sku': 'JUMPER-M-M-20CM', 'name': 'Dupont Jumper Wires Male-Male 20cm', 'description': 'Breadboard jumper cables.', 'cost_price': '0.10', 'sell_price': '0.30', 'stock_qty': 1000, 'supplier_fallback': 'https://www.aliexpress.com/w/wholesale-jumper-wires.html'},
        {'sku': 'BREADBOARD-400', 'name': '400 Point Solderless Breadboard', 'description': 'Mini breadboard for prototyping.', 'cost_price': '1.50', 'sell_price': '3.00', 'stock_qty': 120, 'supplier_fallback': 'https://www.aliexpress.com/w/wholesale-breadboard.html'},
    ]
    Part.objects.bulk_create([
        Part(**data) for data in parts_data
    ], ignore_conflicts=True)
    print("Seeded 8 robotics parts with margin >25%.")
