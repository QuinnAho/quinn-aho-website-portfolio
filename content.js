// everything you'd normally edit lives here, the page builds itself from it.
//
// to add a project, role or skill group, copy a card and change it. every field but title is optional:
//   { title, subtitle, meta: ['date', 'place'], media: { src, alt }, text, bullets: ['...'], links: [{ label, url }] }
//   media is a picture, or with a poster a clip that loops without sound: { src: 'x.mp4', poster: 'x.jpg', alt }
//   figures are big numbers with a small label under each: [{ value: '3.86', label: 'Major GPA' }]
//   logo is a company's mark, drawn small and white whatever its colours: 'media/logos/x.svg'
//
// to add, remove or reorder a whole section, do the same with an entry in `sections`.
// the menu, cube, pages and sheets all follow this order.
//   layout 'grid' puts cards side by side, 'stack' puts them full width under each other
//   'words' sets each card's bullets as a big word list, 'statement' sets one card large,
//   'timeline' is a stack with each card's meta, its dates, in a column on the left
//   a full width card with nothing but links, like contact, shows them big

export const home = {
  title: 'Quinn Aho',
  blurb: 'Software Engineer, Simulation + 3D',
  icon: 'media/icons/home.svg',
  resume: 'media/QuinnAhoResume.pdf',
};

export const sections = [
  {
    id: 'education',
    title: 'Education',
    icon: 'media/icons/education.svg',
    layout: 'statement',
    cards: [
      {
        title: 'Wayne State University',
        subtitle: 'B.S. Computer Science Engineering',
        figures: [
          { value: '2022 - 2026', label: 'Years' },
          { value: '3.86', label: 'Major GPA' },
        ],
      },
    ],
  },

  {
    id: 'skills',
    title: 'Skills',
    icon: 'media/icons/skills.svg',
    layout: 'words',
    cards: [
      { title: 'Languages', bullets: ['Python', 'C++', 'C#', 'GLSL/HLSL'] },
      { title: 'Simulation', bullets: ['Unreal Engine 4/5', 'Unity', 'SITL/HITL', 'Procedural generation', 'Physics tuning', 'Geodata'] },
      { title: 'Tools', bullets: ['Git', 'CI/CD', 'AI coding agents (Claude Code, Codex)'] },
    ],
  },

  {
    id: 'projects',
    title: 'Projects',
    icon: 'media/icons/projects.svg',
    layout: 'grid',
    cards: [
      {
        title: 'Site2Sim',
        media: { src: 'media/projects/site2sim.jpg', alt: 'The terrain Site2Sim fetched for Hocking Hills, Ohio: a slot gorge, a valley and a lake' },
        text: 'Turns a real-world site into a simulation-ready 3D environment.',
        links: [{ label: 'GitHub', url: 'https://github.com/QuinnAho/Site2Sim' }],
      },
      {
        title: 'ClaudeMap',
        media: { src: 'media/projects/claudemap.jpg', alt: 'A ClaudeMap map of its own code, with the systems as linked boxes' },
        text: 'Google Maps for vibecoders.',
        links: [{ label: 'GitHub', url: 'https://github.com/QuinnAho/claudemap' }],
      },
      {
        title: 'Procedural dog animation',
        media: { src: 'media/dog/look.mp4', poster: 'media/dog/look.jpg', alt: 'The dog looks round at a trot, stops and turns' },
        text: 'A border collie whose movement is reshaped by rules to fit the ground.',
        links: [{ label: 'See it move', url: 'dog/' }],
      },
      {
        title: 'Glint3D',
        media: { src: 'media/projects/glint3d.mp4', poster: 'media/projects/glint3d.jpg', alt: 'A wireframe rabbit losing triangles as Glint3D simplifies its mesh' },
        text: 'A lightweight 3D engine built for human and AI + automation driven workflows.',
        links: [{ label: 'GitHub', url: 'https://github.com/QuinnAho/Glint3D' }],
      },
      {
        title: 'Blueprint Health Analyzer',
        media: { src: 'media/projects/blueprint.jpg', alt: "The plugin's report in Unreal: a grade and a list of issues by severity" },
        text: 'An Unreal Engine plugin that finds performance issues before your players do.',
        links: [
          { label: 'Watch Demo', url: 'https://www.youtube.com/watch?v=c7IdFpv8CDs&t=2s' },
          { label: 'Website', url: 'https://immersalab.dev/blueprint-health-analyzer/' },
        ],
      },
      {
        title: 'Earlier work',
        links: [
          { label: 'MILESTONE', url: 'https://github.com/QuinnAho/Milestone' },
          { label: "Golem's Curse", url: 'https://www.youtube.com/watch?v=d8QPDpQtJI4' },
          { label: 'User Management Portal', url: 'https://github.com/QuinnAho/DatabaseProject1' },
          { label: 'Vision VR Enhancements', url: 'https://youtu.be/MM4_4wsBuC8' },
          { label: 'AI Avatar Animation System', url: 'https://youtu.be/xbMaAssRC9g' },
          { label: 'VR Air Awareness Training Simulation', url: 'https://devpost.com/software/vr-air-awareness-training-simulator' },
          { label: 'ATD Positioning Tool', url: 'https://youtu.be/UsT4EdJYFr4' },
          { label: 'RealityRift', url: 'https://devpost.com/software/realityrift' },
          { label: 'UE5 Weather Viz', url: 'https://youtu.be/L1CMBg4MvKo' },
          { label: 'Metahuman Punch Animation', url: 'https://www.youtube.com/watch?v=_YsaMV5zTgg' },
        ],
      },
    ],
  },

  {
    id: 'experience',
    title: 'Experience',
    icon: 'media/icons/experience.svg',
    layout: 'timeline',
    cards: [
      {
        title: 'Neros',
        subtitle: 'Autonomy Simulation Engineer',
        meta: ['Aug 2026 - Present'],
        logo: 'media/logos/neros.svg',
        text: 'Building simulation environments for autonomous systems.',
      },
      {
        title: 'Detroit Defense',
        subtitle: 'Software Engineer (Contract)',
        meta: ['May 2026 - Jul 2026'],
        logo: 'media/logos/detroit-defense.svg',
        text: 'Translated software requirements documentation into system design SysML models for a vehicle program.',
      },
      {
        title: 'Johns Hopkins Applied Physics Lab (APL)',
        subtitle: 'Software Engineering Intern',
        meta: ['May 2024 - 2026', 'Laurel, MD'],
        logo: 'media/logos/jhuapl.svg',
        text: 'Prototyped immersive trainers in Unreal Engine; one earned internal honors and secured continued program funding.',
      },
      {
        title: 'Consistency AI',
        subtitle: 'Founding Unity Engineer',
        meta: ['Oct 2025 - Jan 2026'],
        logo: 'media/logos/phase-pal.svg',
        text: 'Helped ship Phase Pal, an AI desktop companion on Steam.',
        links: [{ label: 'Phase Pal', url: 'https://store.steampowered.com/app/3655450/Phase_Pal/' }],
      },
      {
        title: 'NextGenCoding',
        subtitle: 'Unreal Engineer (Contract)',
        meta: ['Sep 2024 - Nov 2024'],
        text: 'Integrated NVIDIA Audio2Face and ElevenLabs into Unreal Engine to drive real-time AI avatar animation.',
      },
      {
        title: 'GS Engineering',
        subtitle: 'Simulation Engineering Intern',
        meta: ['Nov 2023 - May 2024', 'Houghton, MI'],
        logo: 'media/logos/gs-engineering.svg',
        text: 'Built an Unreal Engine plugin that measures vehicle performance in digital twin simulations.',
      },
      {
        title: 'Corvid Technologies',
        subtitle: 'VR Visualization Intern',
        meta: ['May 2023 - Aug 2023', 'Mooresville, NC'],
        logo: 'media/logos/corvid.png',
        text: 'Built Unreal VR tools in C++ and Blueprints, including IK posing of a crash test dummy.',
      },
    ],
  },

  {
    id: 'contact',
    title: 'Contact',
    icon: 'media/icons/contact.svg',
    layout: 'stack',
    cards: [
      {
        title: 'Say hi',
        links: [
          { label: 'quinnaho123@gmail.com', url: 'mailto:quinnaho123@gmail.com' },
          { label: 'LinkedIn', url: 'https://www.linkedin.com/in/quinn-aho-76b315223/' },
          { label: 'GitHub', url: 'https://github.com/QuinnAho' },
          { label: 'YouTube', url: 'https://www.youtube.com/@quinnaho7429' },
        ],
      },
    ],
  },
];

// the little messages that fade in and out in the header
export const guide = {
  welcome: ['oh hey', "move around, there's a hidden message"],
  idle: [
    "surely you're impressed",
    'yes, i built all of this',
    'not bad, right?',
    'take your time, no rush',
  ],
  // shown as soon as the visitor does the thing
  onExplore: 'good call',
  onCube: 'grab the cube and drag it',
  onResume: 'straight to the resume. respect',
  onOpenSection: "now we're talking",
  onCloseSection: "there's more, keep going",
  onPaint: { 3: 'fun, right?', 10: "ok, now you're just playing" }, // clicks on the fluid
  // shown once, this many seconds in, unless the visitor already did it. `when` holds it back until they've done that first
  reminders: [
    { after: 8, unless: 'explored', text: 'scroll down, the good stuff is below' },
    { after: 15, when: 'explored', unless: 'paged', text: 'it scrolls sideways too' },
    { after: 25, unless: 'opened', text: 'go on, hit view' },
    { after: 40, unless: 'contacted', text: 'impressed yet? say hi' },
  ],
};
