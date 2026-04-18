# RoboGuide — Improvement Scenarios & Virtual Customer Validation

> **Doc Version:** 1.0  
> **Role:** Acting Product Manager  
> **Date:** 2026-04-18  
> **Goal:** Identify high-impact improvement scenarios for RoboGuide and validate them against virtual customer personas representing aspiring robotics engineers.

---

## 1. Executive Summary

RoboGuide currently serves as a **gamified content directory** — curated YouTube channels, GitHub projects, role paths, and quests tied to an anonymous XP system. While this works well for "discovery," qualitative analysis suggests that users drop off after the initial "novelty" phase because the platform lacks **progression depth**, **personalization**, **hands-on application**, and **community support**.

This document proposes **7 improvement scenarios** and validates them against **4 virtual customer personas** to ensure we build what robotics learners actually need.

---

## 2. Improvement Scenarios

### Scenario 1: Structured Skill-Tree Roadmaps
**Current State:** `RolePath` lists recommended channels and projects, but there is no defined learning order or prerequisite graph. A beginner clicking "SLAM" sees advanced repos mixed with introductory videos.

**Problem:** Users feel overwhelmed. They don't know *which* resource to consume *first*, or when they are "ready" for the next topic.

**Proposed Feature:** Replace flat role paths with visual **Skill Trees**. Each node is a micro-topic (e.g., "TF2 Basics", "LiDAR Drivers", "ICP Algorithm"). Nodes have prerequisites and unlock upon completion. Quests and resources are mapped to nodes.

**Impact:** ↑ Role selection conversion, ↑ Session duration, ↓ Bounce rate  
**Effort:** Medium-High (new model + frontend graph component)  
**Priority:** 🔴 High

---

### Scenario 2: Unified Smart Search & Tag Cross-Reference
**Current State:** Users can only filter by broad category (`ros`, `slam`, etc.). There is no full-text search across YouTube descriptions, GitHub READMEs, or quest steps.

**Problem:** A user interested in "MoveIt 2" or "Gazebo Harmonic" must manually scan lists. Discovery is inefficient.

**Proposed Feature:** A global search bar indexing `YouTubeChannel.featured_topics`, `GitHubProject.tags`, `Quest.steps`, and `RolePath.skills`. Results should be faceted by resource type and difficulty.

**Impact:** ↑ Resource click-through rate, ↑ Quest completion  
**Effort:** Low-Medium (Django `Q` queries or simple FTS on SQLite)  
**Priority:** 🟡 Medium-High

---

### Scenario 3: Community Hub — Study Groups & Peer Q&A
**Current State:** RoboGuide is a solo experience. There is no way for users to ask "How do I fix this RViz error?" or find accountability partners.

**Problem:** Robotics has a steep hardware-software integration curve. Learners abandon the field when stuck because they lack mentorship or peer support.

**Proposed Feature:** Add lightweight community features:
- **Topic Threads** linked to each Quest / Resource.
- **Study Squad** formation (2–4 users pledging to finish a Quest together).
- **Mentor Badges** for advanced users who answer questions.

**Impact:** ↑ Retention (7-day), ↑ NPS, organic content generation  
**Effort:** High (moderation, real-time updates, anti-spam)  
**Priority:** 🟡 Medium (start with Discord bridge or embedded comment system MVP)

---

### Scenario 4: Embedded "Micro-Labs" (Hands-On Validation)
**Current State:** All learning is passive (watch video → click link). There is no way to verify if the user actually *did* anything.

**Problem:** Aspiring engineers need to write code, launch nodes, and see sensor data. External links bounce them out of the flow, and we lose engagement.

**Proposed Feature:** Integrate **browser-based micro-labs**:
- ROS 2 code quizzes (e.g., "Write a publisher in rclpy" with autograding via WebAssembly or sandboxed container).
- Block-based simulation previews (like a mini Gazebo Web viewer) for kinematics exercises.
- Quest completion should require uploading a screenshot or passing a code check, not just clicking "Done."

**Impact:** ↑ Quest integrity, ↑ Employer trust in RoboGuide certificates, ↑ User skill confidence  
**Effort:** 🔵 Very High (infrastructure + safety)  
**Priority:** 🔵 Medium (pilot with 1–2 coding quizzes first)

---

### Scenario 5: Personalization Engine — "My Robotics DNA"
**Current State:** Every user sees the same homepage and same quest list. The `UserProfile` tracks XP but does not drive recommendations.

**Problem:** A user who has completed all CV quests still sees CV beginner content. Conversely, a user struggling with SLAM gets no remedial suggestions.

**Proposed Feature:** A recommendation layer based on `visited_channels`, `visited_projects`, `completed_quests`, and `selected_role`:
- **Adaptive Homepage:** "Because you studied SLAM, try this advanced LoRa repo."
- **Difficulty Calibration:** Auto-tag user as "Beginner / Intermediate / Advanced" per skill branch.
- **Spaced Repetition:** Surface previously visited resources for review.

**Impact:** ↑ Average XP per session, ↑ Long-term retention  
**Effort:** Medium (algorithmic logic on existing data)  
**Priority:** 🔴 High

---

### Scenario 6: Persistent Accounts & Cross-Device Sync
**Current State:** Identity is tied to `session_key`. Clearing cookies or switching devices resets progress.

**Problem:** Users are frustrated when their phone shows Level 1 after they reached Level 8 on their laptop.

**Proposed Feature:** Implement OAuth 2.0 (GitHub / Google) and migrate anonymous profiles on first login. Store progress server-side keyed to `email` or `github_id`.

**Impact:** ↑ Retention, ↑ Cross-device usage, enables social features  
**Effort:** Medium (already listed in Backend.md Future Enhancements)  
**Priority:** 🔴 High (foundational for all other social/personalization features)

---

### Scenario 7: Career Bridge — From Learning to Employment
**Current State:** Role paths describe skills but do not connect to the job market. There is no interview prep or portfolio export.

**Problem:** Users ask, "I've reached Level 12 and finished 5 quests. So what? Will this help me get hired?"

**Proposed Feature:**
- **Job Mapping:** Annotate each `RolePath` with real job titles (e.g., "Perception Engineer → Job listings at [Company X]").
- **Portfolio Export:** Generate a public profile page (`/u/username`) showing completed quests, skill tree progress, and GitHub repos visited. Shareable as a résumé supplement.
- **Mock Interview Quests:** Text-based or community-driven technical Q&A quests.

**Impact:** ↑ User motivation, potential B2B revenue (companies sourcing talent), viral sharing  
**Effort:** Medium (portfolio page is low effort; job mapping is ongoing curation)  
**Priority:** 🟡 Medium

---

## 3. Virtual Customer Personas

To validate these scenarios, we interviewed **four virtual customers** who represent our core user segments.

### Persona A: Alex — The Overwhelmed CS Student
- **Background:** 3rd-year Computer Science, knows Python/C++, never touched ROS.
- **Goal:** Land a robotics internship in 6 months.
- **Pain Point:** "There are 500 GitHub repos for SLAM. I don't know which one is for *me*."
- **Device Usage:** Laptop for coding, phone for watching videos.

### Persona B: Bella — The Transitioning Software Engineer
- **Background:** 2 years as a backend web developer. Wants to switch to autonomous vehicles.
- **Goal:** Build a credible project portfolio and understand the hiring bar.
- **Pain Point:** "I can follow tutorials, but I don't know if my project is 'industry-grade' enough."
- **Device Usage:** Desktop only.

### Persona C: Carlos — The Self-Taught Maker
- **Background:** Built drones from kits, knows soldering and PID tuning. Weak in AI/Deep Learning.
- **Goal:** Add computer vision to his drone for obstacle avoidance.
- **Pain Point:** "Videos are great, but I learn by crashing hardware. I need exercises, not just links."
- **Device Usage:** Tablet in the workshop, laptop for coding.

### Persona D: Diana — The Hardware-First Electronic Engineer
- **Background:** 4 years in PCB design and embedded C. Intimidated by Linux, Docker, and modern ML frameworks.
- **Goal:** Transition to robotics software without losing her hardware edge.
- **Pain Point:** "I feel lost in the software ecosystem. I need a roadmap that respects my hardware background."
- **Device Usage:** Phone during commute, laptop in the evening.

---

## 4. Validation Matrix: Personas vs. Scenarios

| Scenario | Alex (CS Student) | Bella (SWE Transition) | Carlos (Maker) | Diana (Hardware Eng) |
|----------|-------------------|------------------------|----------------|----------------------|
| **1. Skill-Tree Roadmaps** | ✅ *"Finally, I can see what to learn before SLAM."* | ✅ *"This is exactly what I need — a checklist for my transition."* | ⚠️ *"Good, but I want to skip the theory and go straight to drone labs."* | ✅ *"A roadmap that starts from embedded C → ROS 2 → CV? Perfect."* |
| **2. Smart Search** | ✅ *"I searched 'MoveIt' and found both a video and a repo instantly."* | ✅ *"I need to find C++ projects specifically; tags help."* | ✅ *"Searching 'ArduPilot' should show everything at once."* | ⚠️ *"Useful, but only if the tags are consistent."* |
| **3. Community Hub** | ✅ *"I need somewhere to ask why my TF frames are broken."* | ✅ *"Study squads would keep me accountable."* | ✅ *"I want to share my build logs and get feedback."* | ⚠️ *"I prefer reading answers to asking questions."* |
| **4. Micro-Labs** | ⚠️ *"In-browser coding is cool, but I need real ROS on my machine eventually."* | ✅ *"Autograded exercises would prove I actually know the material."* | 🔥 *"YES. Let me simulate a LiDAR scan before I buy the $400 sensor."* | ⚠️ *"I need hardware-in-the-loop, not just browser toys."* |
| **5. Personalization** | ✅ *"Stop showing me aerial stuff; I want manipulation."* | ✅ *"If I finish a quest, push me to the next level automatically."* | ✅ *"Show me CV repos since I finished the OpenCV quest."* | ✅ *"Don't show me advanced DL if I haven't finished Python basics."* |
| **6. Persistent Accounts** | 🔥 *"I switched to my phone and lost my streak. This is #1 priority."* | ✅ *"I want to share my profile with recruiters."* | ✅ *"I use a tablet in my garage and laptop inside. Sync is a must."* | ✅ *"Commute phone + home laptop. Need sync."* |
| **7. Career Bridge** | ✅ *"If Level 10 maps to a real internship, I'll grind every day."* | 🔥 *"A shareable portfolio page is literally my #1 need right now."* | ⚠️ *"I don't want a job; I want to launch my own product. Less relevant."* | ✅ *"Mock interviews and job mapping would give me confidence to quit my current role."* |

---

## 5. Synthesis & Prioritized Roadmap

### 5.1 What the Virtual Customers Agreed On
1. **Skill Trees (#1)** and **Persistent Accounts (#6)** are the two highest-impact, most universally demanded features.
2. **Micro-Labs (#4)** polarized users. Carlos (maker) loved it; Diana (hardware) found it insufficient. **Recommendation:** Start with lightweight code quizzes and simulation *previews*, not full IDEs.
3. **Career Bridge (#7)** is a huge motivator for job-seekers (Alex, Bella, Diana) but irrelevant to hobbyists (Carlos). It should be optional/opt-in.
4. **Community (#3)** has latent demand, but users want *quality* over quantity. An MVP Discord bridge or Quest-level comments is safer than building a full forum.

### 5.2 Recommended Roadmap (Next 3 Quarters)

#### Q2 — Foundation & Retention
- [ ] **Persistent Accounts** (OAuth 2.0 + profile migration)
- [ ] **Skill-Tree Roadmaps** (backend graph model + frontend D3/vis.js tree)
- [ ] **Smart Search** (Django full-text search across tags, topics, and descriptions)

#### Q3 — Engagement & Depth
- [ ] **Personalization Engine** ("My Robotics DNA" adaptive homepage)
- [ ] **Community MVP** (Quest-level comment threads + Discord webhook bridge)
- [ ] **Micro-Lab Pilots** (3–5 browser-based ROS 2 / Python quizzes with autograding)

#### Q4 — Monetization & Career
- [ ] **Portfolio Export** (public `/u/username` profile page)
- [ ] **Job Mapping** (curated job description templates linked to RolePaths)
- [ ] **Mock Interview Quests** (community-contributed Q&A + peer review)

---

## 6. Risk & Mitigation

| Risk | Mitigation |
|------|------------|
| **Skill Tree becomes too rigid** | Allow "skip prerequisites" button for experienced users (Carlos) with a warning. |
| **Micro-Labs are too expensive to host** | Use client-side WebAssembly (e.g., Pyodide) for Python quizzes; avoid cloud containers for MVP. |
| **Community becomes toxic/low-quality** | Seed with moderated Discord first; upvote/downvote system before building custom forum. |
| **OAuth scares privacy-conscious makers** | Offer "Continue as Guest" with explicit "Link Account Later" flow. |
| **Job data becomes stale** | Partner with 2–3 robotics hiring managers for quarterly updates rather than scraping. |

---

## 7. Next Steps for the Team

1. **Design:** Produce low-fidelity wireframes for the Skill Tree (desktop + mobile).
2. **Backend:** Draft the `SkillNode` model and its relationship to `Quest`, `YouTubeChannel`, and `GitHubProject`.
3. **Frontend:** Spike a D3.js or React-Flow prototype for the tree visualization.
4. **PM:** Schedule a virtual user testing session with 5 real robotics students to validate the wireframes before Q2 sprint commitment.

---

*End of Document*
