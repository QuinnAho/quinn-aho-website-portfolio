// everything you'd normally edit lives here, the page builds itself from it.
//
// to add a project, job or skill group, copy a card and change it. every field but title is optional:
//   { title, subtitle, meta: ['date', 'place'], text, bullets: ['...'], links: [{ label, url }] }
//
// to add, remove or reorder a whole section, do the same with an entry in `sections`.
// the menu, cube, pages and sheets all follow this order.
//   layout 'grid' puts cards side by side, 'stack' puts them full width under each other
//   a card with nothing but links, like contact, shows them big

export const home = {
  title: 'Quinn Aho',
  blurb: "Hi! I'm Quinn: Software engineer with a lot of interests: AI, Graphics, Game Engines, Full Stack.",
  icon: 'media/icons/home.svg',
  resume: 'media/QuinnAhoResume.pdf',
};

export const sections = [
  {
    id: 'education',
    title: 'Education',
    blurb: 'Quick snapshot of my academic background.',
    icon: 'media/icons/education.svg',
    layout: 'stack',
    cards: [
      {
        title: 'Wayne State University',
        subtitle: 'B.S. in Computer Science Engineering',
        meta: ['Aug 2022 - May 2026', 'Major GPA: 3.86', 'Overall GPA: 3.2'],
        bullets: [
          'Relevant coursework: Computer Graphics I, DSA, Game Programming, CS I&II, Java, C++ for Gaming, Intro to LLMs, 3D Graphical and Geometric Modeling.',
          "Awards: Congressional App Challenge (Winner), Dean's List (3 years), Edward & Bernard Gaffney Scholarships.",
        ],
      },
    ],
  },

  {
    id: 'skills',
    title: 'Skills',
    blurb: 'My favourite engines, tools and languages, at a glance.',
    icon: 'media/icons/skills.svg',
    layout: 'grid',
    cards: [
      {
        title: 'Engines & XR',
        bullets: [
          'Unreal Engine 4/5 (C++ / Blueprints)',
          'Unity (C#)',
          'XR Dev (HTC & Oculus SDK)',
          'MetaHuman, Niagara, Sequencer',
        ],
      },
      {
        title: 'Graphics & Shaders',
        bullets: [
          'OpenGL, GLSL/HLSL',
          'Real-time rendering & post',
          'Procedural FX / VFX',
          'Optimization & profiling',
        ],
      },
      {
        title: 'Languages',
        bullets: [
          'C++, C#, Java, Python',
          'JavaScript / TypeScript (web/Three.js)',
        ],
      },
      {
        title: 'Tools & DCC',
        bullets: [
          'Blender, Houdini, Substance',
          'NX, SolidWorks, 3ds Max',
          'Ableton (sound design), DaVinci Resolve',
        ],
      },
      {
        title: 'DevOps & Process',
        bullets: [
          'Git, Perforce (GitLab/Bitbucket)',
          'Jira, Confluence, Agile/Scrum',
          'CI/CD, PowerShell, Virtualization',
        ],
      },
      {
        title: 'Backend & Web',
        bullets: [
          'Node.js, MongoDB',
          'HTML/CSS/JS, Three.js',
          'Hugging Face, GPT API',
        ],
      },
    ],
  },

  {
    id: 'projects',
    title: 'Projects',
    blurb: 'A tour of personal and team work, from prototypes to polished builds.',
    icon: 'media/icons/projects.svg',
    layout: 'grid',
    cards: [
      {
        title: 'Blueprint Health Analyzer',
        text: 'Unreal Editor plugin that catches Blueprint and asset issues with deterministic reports for faster fixes and CI enforcement.',
        links: [
          { label: 'Watch Demo', url: 'https://www.youtube.com/watch?v=c7IdFpv8CDs&t=2s' },
          { label: 'Website', url: 'https://immersalab.dev/blueprint-health-analyzer/' },
        ],
      },
      {
        title: 'Glint3D',
        text: 'Fast, lightweight 3D viewer and renderer built for AI and automation. Focuses on deterministic JSON Ops and headless rendering for CI/CD.',
        links: [{ label: 'GitHub', url: 'https://github.com/QuinnAho/Glint3D' }],
      },
      {
        title: 'MILESTONE',
        text: 'AI-ready, machine-readable workflow that improves prompts, tracks AI actions, and keeps progress clear and controlled. Built with Electron and React.',
        links: [{ label: 'GitHub', url: 'https://github.com/QuinnAho/Milestone' }],
      },
      {
        title: "Golem's Curse",
        text: 'Full-length UE5 cinematic with original sound/post.',
        links: [{ label: 'Watch', url: 'https://www.youtube.com/watch?v=d8QPDpQtJI4' }],
      },
      {
        title: 'User Management Portal',
        text: 'Full-stack authentication with advanced search and filtering. Node.js, Express, MySQL, and vanilla JavaScript.',
        links: [{ label: 'GitHub', url: 'https://github.com/QuinnAho/DatabaseProject1' }],
      },
      {
        title: 'Vision VR Enhancements',
        text: "UX features and debug tools for Corvid's in-house sim software.",
        links: [{ label: 'Watch', url: 'https://youtu.be/MM4_4wsBuC8' }],
      },
      {
        title: 'AI Avatar Animation System',
        text: 'Real-time animation blending with Audio2Face + ElevenLabs.',
        links: [{ label: 'Watch', url: 'https://youtu.be/xbMaAssRC9g' }],
      },
      {
        title: 'KPI Recorder',
        text: 'Unreal plugin to extract simulation data and compute KPIs for vehicle analysis.',
      },
      {
        title: 'VR Air Awareness Training Simulation',
        text: 'Air-awareness trainer with real-time comeout control and hand tracking.',
        links: [{ label: 'Devpost', url: 'https://devpost.com/software/vr-air-awareness-training-simulator' }],
      },
      {
        title: 'Raytheon Cinematic',
        text: 'UE sequencer promo with custom FX and CAD translation.',
      },
      {
        title: 'ATD Positioning Tool',
        text: 'VR IK tool to intuitively pose Hybrid III ATD with joint limits.',
        links: [{ label: 'Watch', url: 'https://youtu.be/UsT4EdJYFr4' }],
      },
      {
        title: 'Military Ground Vehicle Sim',
        text: 'Interactive military simulations and optimized VR environments.',
      },
      {
        title: 'RealityRift',
        text: 'Hackathon VR with AI + MetaHumans for interactive history.',
        links: [{ label: 'Devpost', url: 'https://devpost.com/software/realityrift' }],
      },
      {
        title: 'UE5 Weather Viz',
        text: 'Weather visualization system for architectural workflows (C++/Blueprint).',
        links: [{ label: 'Watch', url: 'https://youtu.be/L1CMBg4MvKo' }],
      },
      {
        title: 'Metahuman Punch Animation',
        text: 'Quick mocap + keyframed test.',
        links: [{ label: 'Watch', url: 'https://www.youtube.com/watch?v=_YsaMV5zTgg' }],
      },
    ],
  },

  {
    id: 'experience',
    title: 'Experience',
    blurb: 'Roles, responsibilities and measurable impact across teams.',
    icon: 'media/icons/experience.svg',
    layout: 'stack',
    cards: [
      {
        title: 'Johns Hopkins Applied Physics Lab (APL)',
        subtitle: 'Immersive / Software Development Intern',
        meta: ['May 2024 - Present', 'Laurel, MD'],
        text: 'Contributed to vehicle training simulation software for Navy soldiers using Unity (C#). Built an internal CAD viewer in Unreal Engine for maintainers to inspect vehicle subsystems. Developed shaders and environment effects to improve simulation realism. Supported DevOps tasks: PowerShell scripting, virtualization, and CI/CD setup.',
      },
      {
        title: 'GS Engineering',
        subtitle: 'Simulation Engineering Intern',
        meta: ['Nov 2023 - May 2024', 'Houghton, MI'],
        text: 'Led development of a KPI plugin in Unreal Engine to extract/analyze vehicle simulation data. Created/rigged vehicle mockups in Blender; tuned collision and suspension in UE. Participated in Agile scrums and cross-team planning.',
      },
      {
        title: 'GS Engineering',
        subtitle: 'Technology Growth Intern (High School)',
        meta: ['May 2021 - Aug 2022', 'Houghton, MI'],
        text: 'Researched and developed VR simulation environments for military applications in UE. Helped establish CAD-to-game-engine workflows for engineering visualization.',
      },
      {
        title: 'Corvid Technologies',
        subtitle: 'VR Visualization Intern',
        meta: ['May 2023 - Aug 2023', 'Mooresville, NC'],
        text: 'Developed UE4/UE5 Blueprint & C++ VR tools; delivered a Raytheon promo cinematic. Built a VR IK ATD positioning tool with per-DoF joint limits and IK posing. Improved VISION: label mapping, menu reset, material error checks, etc.',
      },
      {
        title: 'NextGenCoding',
        subtitle: 'Junior Unreal Developer (Contract)',
        meta: ['Sept 2024 - Nov 2024'],
        text: 'Integrated APIs and designed animation systems for realistic AI MetaHuman interactions. Worked with ElevenLabs and NVIDIA Audio2Face for real-time voice-to-facial sync.',
      },
    ],
  },

  {
    id: 'contact',
    title: 'Contact',
    blurb: "Let's get in touch, open to collaborations and new opportunities.",
    icon: 'media/icons/contact.svg',
    layout: 'stack',
    cards: [
      {
        title: 'Say hi',
        links: [
          { label: 'quinnaho123@gmail.com', url: 'mailto:quinnaho123@gmail.com' },
          { label: 'LinkedIn', url: 'https://www.linkedin.com/in/quinn-aho-76b315223/' },
        ],
      },
    ],
  },
];

// the little messages that fade in and out in the header
export const guide = {
  welcome: ['welcome', 'hint: move around the screen to find a hidden message'],
  idle: [
    'welcome to my site',
    'enjoying the visuals?',
    'each project tells a story',
    'built with passion and precision',
  ],
  // shown as soon as the visitor does the thing
  onExplore: "let's explore",
  onCube: 'hint: click and drag the cube to navigate',
  onResume: 'thanks for checking out my resume',
  onOpenSection: 'diving deeper... nice',
  onCloseSection: 'back to browsing',
  onPaint: { 3: 'nice, the fluid sim is pretty mesmerizing', 10: "you're getting the hang of it" }, // clicks on the fluid
  // shown once, this many seconds in, unless the visitor already did it. `when` holds it back until they've done that first
  reminders: [
    { after: 8, unless: 'explored', text: 'scroll down to explore my work' },
    { after: 15, when: 'explored', unless: 'paged', text: 'try scrolling horizontally through the pages' },
    { after: 25, unless: 'opened', text: 'open a section to see more details' },
    { after: 40, unless: 'contacted', text: "like what you see? let's connect!" },
  ],
};
