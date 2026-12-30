export type ProjectCategory = "automation" | "vr" | "web";

export interface ProjectMetric {
  label: string;
  value: string;
}

export interface ProjectFeature {
  title: string;
  detail: string;
}

export interface ProjectItem {
  id: string;
  short: string;
  title: string;
  client: string;
  category: ProjectCategory;
  secondaryCategory?: ProjectCategory;
  categoryLabel: string;
  year: string;
  tagline: string;
  tags: string[];
  images: string[];
  imageFit?: "cover" | "contain";
  glyph: string;
  demoUrl?: string;
  demoLabel?: string;
  secondaryUrl?: string;
  secondaryLabel?: string;
  role: string;
  overview: string;
  challenge: string;
  solution: string;
  metrics: ProjectMetric[];
  features: ProjectFeature[];
}

export interface ExperienceItem {
  id: string;
  company: string;
  role: string;
  period: string;
  summary: string;
  highlights: string[];
  relatedProjectId?: string;
}

export interface HeroMediaSlide {
  id: string;
  label: string;
  projectId: string;
  image: string;
  caption: string;
  spec: string;
}

export interface CapabilityGroup {
  id: string;
  label: string;
  tools: string[];
  proof: string;
}

export const PROFILE = {
  name: "Steven Lai",
  email: "www.a98590715@gmail.com",
  github: "https://github.com/ifung2020",
  cvPath: "/Steven_Lai_CV.pdf",
  portrait: "/profile.png",
  location: "Hong Kong",
  headlineLines: ["Systems that hold", "under live crowds."] as const,
  lead: "Steven Lai builds zero-install WebAR event installations, commercial Unity VR attractions, and retail operations automation in Hong Kong.",
  quote:
    "Good software shouldn’t need a quiet room to work — it has to hold up during morning warehouse rushes, peak-hour VR floors, and crowded outdoor events.",
};

export const HERO_MEDIA_SLIDES: HeroMediaSlide[] = [
  {
    id: "webar-live",
    label: "Run With Us",
    projectId: "run-with-us-webar",
    image: "/projects/webar/webar-preview.jpg",
    caption: "HKAYD × Li-Ning 12ft × 10ft interactive WebAR photo backdrop",
    spec: "Three.js · MindAR · 1080p30",
  },
  {
    id: "varlive-vr",
    label: "Varlive Horror",
    projectId: "vr-horror",
    image: "/projects/horror/horror1.jpg",
    caption: "Commercial Halloween VR attraction built in Unity & C#",
    spec: "Unity · FSM AI · 0% downtime",
  },
  {
    id: "central-market",
    label: "Central Market",
    projectId: "central-market-vr",
    image: "/projects/market/market4.jpg",
    caption: "Walkable VR heritage archive of 1841-era Hong Kong",
    spec: "Unity 3D · 4 exhibition halls",
  },
  {
    id: "webar-kit",
    label: "QR Test Kit",
    projectId: "run-with-us-webar",
    image: "/projects/webar/webar-testkit.jpg",
    caption: "Browser backdrop simulator & print-ready 2048px QR generator",
    spec: "Firebase CDN · 2048px PNG/SVG",
  },
];

export const PROJECTS: ProjectItem[] = [
  {
    id: "run-with-us-webar",
    short: "Run With Us WebAR",
    title: "WebAR Photo Backdrop — Run With Us 2026",
    client: "HKAYD × Li-Ning",
    category: "vr",
    secondaryCategory: "web",
    categoryLabel: "WebAR · 3D",
    year: "2026",
    tagline:
      "Zero-app-download mobile WebAR filter for a 12ft × 10ft physical event banner with crowd-proof tracking.",
    tags: ["Three.js", "MindAR", "WebRTC", "Vite", "Firebase"],
    images: [
      "/projects/webar/webar-preview.jpg",
      "/projects/webar/webar-testkit.jpg",
      "/projects/webar/webar-welcome.jpg",
    ],
    imageFit: "cover",
    glyph: "AR",
    demoUrl: "https://run-with-us-2026-ar-hk.web.app/",
    demoLabel: "Live WebAR App",
    secondaryUrl: "https://run-with-us-2026-ar-hk.web.app/test-kit.html",
    secondaryLabel: "Test Kit (Backdrop + QR)",
    role: "WebAR & Frontend Engineer · Hong Kong Association of Youth Development (HKAYD) × Li-Ning (陽光活力跑)",
    overview:
      "A zero-app-download, bilingual (Traditional Chinese / English) browser WebAR photo backdrop experience engineered for a physical 12ft × 10ft event banner at HKAYD × Li-Ning's Run With Us 2026 (陽光活力跑). Event guests scan a printed standee QR code on iOS Safari or Android Chrome to launch a 1080p live AR camera where official vector artwork pops into 3D foreground space around group photos.",
    challenge:
      "Physical event photo backdrops fail under real crowds: guests standing in front of the banner occlude the lower half of the tracking image, outdoor glare breaks optical tracking mid-pose, and iOS Safari, Android Chrome, and in-app webviews each handle WebRTC cameras and photo downloads differently.",
    solution:
      "Compiled a dual-target MindAR tracking file covering both the full 12ft × 10ft banner and the upper 55% header above head height, paired with Three.js sRGB vector rendering, three crowd-proof UX modes (Auto Track, 1-tap Lock Filter, and frustum-scaled touch Free Place), a 1920×1080 WebRTC + HTML5 Canvas composite capture pipeline, and a browser Test Kit plus CLI print-signage generator on Firebase Hosting.",
    metrics: [
      { label: "Event & Client", value: "HKAYD × Li-Ning · 12ft × 10ft Banner" },
      { label: "Tracking & Render", value: "Dual-Target MindAR · Three.js sRGB" },
      { label: "Capture Pipeline", value: "1920×1080 30 fps · Zero App Download" },
    ],
    features: [
      {
        title: "Dual-Target Image Tracking & Occlusion Handling",
        detail:
          "Compiled a dual-target MindAR file (targets.mind) indexing both the full backdrop and the upper 55% banner above head height so tracking locks reliably even when groups stand across the lower half.",
      },
      {
        title: "Official Vector AR Filter Pipeline",
        detail:
          "Converted the designer's Adobe Illustrator artwork via Swift PDFKit/CoreGraphics and Python (Pillow / NumPy) into a 2048px transparent PNG rendered in Three.js with sRGBEncoding, NoToneMapping, and a soft depth shadow keeping the center open for guests.",
      },
      {
        title: "Crowd-Proof UX Modes (Auto · Lock · Free Place)",
        detail:
          "Built Auto Track, 1-tap Lock Filter (freezing the 3D AR overlay in place for group photos), and Free Place (frustum-scaled 1-finger drag and 2-finger pinch-to-scale fallback under harsh glare or dense crowds).",
      },
      {
        title: "1080p WebRTC Camera & Cross-Platform Saving",
        detail:
          "Upgraded getUserMedia to 1920×1080 (30 fps) with continuous autofocus and built a high-DPI composite capture pipeline (camera + WebGL overlay + toggleable watermark + 3s countdown) with iOS Share Sheet, Android/Desktop download, and data:image/jpeg webview support.",
      },
      {
        title: "Bilingual Mobile UI & Interactive Test Kit",
        detail:
          "Designed a responsive Traditional Chinese / English mobile camera interface paired with a browser Test Kit (test-kit.html) combining the target banner and live QR export for instant remote verification.",
      },
      {
        title: "CLI Print Signage & QR Asset Generator",
        detail:
          "Automated event print production with Node.js, qrcode, and Puppeteer outputting 2048px print PNGs, vector SVGs, and printable A4 standee signage.",
      },
    ],
  },
  {
    id: "clp-logistics",
    short: "CLP Shipment Flow",
    title: "Automated Shipment & Logistics Workflow",
    client: "Decathlon HK",
    category: "automation",
    categoryLabel: "Operations Automation",
    year: "2026",
    tagline:
      "Daily branch deliveries filtered from master warehouse feeds, split by sport, and emailed as PDFs automatically.",
    tags: ["Apps Script", "PDF Export", "Google Workspace"],
    images: ["/projects/decathlon-logo.svg"],
    imageFit: "contain",
    glyph: "CLP",
    role: "Automation Engineer · Omni Sports Leader (Decathlon HK — Tuen Mun)",
    overview:
      "An end-to-end Google Apps Script logistics pipeline built for Decathlon HK's Tuen Mun branch that ingests corporate warehouse master files, isolates branch deliveries and customs-inspected parcels, exports sport-categorized PDF packing lists, and dispatches scheduled HTML email summaries before morning shifts.",
    challenge:
      "Every morning, floor leaders manually downloaded multi-branch warehouse spreadsheets, filtered thousands of rows for Tuen Mun, separated customs-held cartons, and printed sport-zone receiving lists by hand — burning opening-shift hours and risking missed priority stock.",
    solution:
      "Engineered an automated Google Workspace pipeline backed by time-driven triggers and custom in-sheet operator menus. The script parses master CLP feeds, groups cartons by sport department and customs hold status, renders print-ready A4 PDFs in Drive, and emails structured HTML digests straight to store leads.",
    metrics: [
      { label: "Deployment", value: "Decathlon HK — Tuen Mun Branch" },
      { label: "Pipeline", value: "Master Sheet → Sport PDFs → HTML Email" },
      { label: "Operational Impact", value: "0 Manual Morning Sorting Steps" },
    ],
    features: [
      {
        title: "Branch & Customs Filtering Engine",
        detail:
          "Parses multi-branch corporate warehouse spreadsheets automatically to isolate Tuen Mun deliveries while surfacing customs-inspected cartons at the top of each manifest.",
      },
      {
        title: "Sport-Categorized PDF Packing Lists",
        detail:
          "Builds clean, print-ready A4 PDF tables grouped by sport department so floor teams can distribute receiving sheets straight to each aisle.",
      },
      {
        title: "Scheduled Morning HTML Digests",
        detail:
          "Runs on unattended morning triggers to send an HTML breakdown (total cartons, pallet split, customs alerts) with attached PDFs to store captains.",
      },
      {
        title: "Custom In-Sheet Operator Controls",
        detail:
          "Added one-click Google Sheets menu actions so duty managers can re-run ad-hoc shipment batches or regenerate single-department manifests on demand.",
      },
    ],
  },
  {
    id: "tm-logbook",
    short: "Store Logbook",
    title: "Store Logbook Sign-Out & Safety Compliance",
    client: "Decathlon HK",
    category: "automation",
    categoryLabel: "Safety Automation",
    year: "2026",
    tagline:
      "Automated shift-report reminders, midnight multi-zone sign-out audits, and verified one-click batch sign-out.",
    tags: ["Apps Script", "Triggers", "Compliance"],
    images: ["/projects/decathlon-logo.svg"],
    imageFit: "contain",
    glyph: "LOG",
    role: "Automation Engineer · Omni Sports Leader (Decathlon HK — Tuen Mun)",
    overview:
      "A store-wide safety compliance and duty-handover automation suite for Decathlon HK (Tuen Mun) that monitors opening, handover, and closing reports, audits multi-zone staff and visitor sign-in sheets at midnight, and gives duty captains a verified one-click batch sign-out tool.",
    challenge:
      "Retail safety rules require verified opening/closing shift logs and contractor sign-outs across multiple store zones. During busy closes, unsigned entries forced duty managers to cross-check spreadsheet tabs manually late at night.",
    solution:
      "Built a multi-trigger Google Apps Script compliance watchdog paired with an in-sheet operator toolbar. Scheduled checks verify shift handovers before transitions, run a midnight multi-zone scan alerting captains to open rows, and clear verified departures in one validated click.",
    metrics: [
      { label: "Coverage", value: "Opening · Handover · Closing · 00:00 Audit" },
      { label: "Admin Action", value: "1-Click Verified Batch Sign-Out" },
      { label: "Escalation", value: "Automated Duty Captain Alerts" },
    ],
    features: [
      {
        title: "Shift-Report Reminder Triggers",
        detail:
          "Time-driven triggers check opening, mid-day handover, and closing safety logs on schedule and fire targeted prompts only when an entry is missing.",
      },
      {
        title: "Midnight Multi-Zone Safety Audit",
        detail:
          "Scans every store zone visitor and staff log tab at 00:00, compiling any unsigned rows into an immediate alert email for duty captains.",
      },
      {
        title: "One-Click Verified Batch Sign-Out",
        detail:
          "Custom spreadsheet menu tool that validates open rows, stamps accurate departure timestamps across zones, and records the authorizing manager.",
      },
      {
        title: "Schema Guardrails & Confirmations",
        detail:
          "Prevents accidental overwrites or malformed log rows with built-in field validation and confirmation dialogs inside Google Sheets.",
      },
    ],
  },
  {
    id: "vr-horror",
    short: "Varlive VR Horror",
    title: "Commercial VR Horror Attraction",
    client: "Varlive HK",
    category: "vr",
    categoryLabel: "Unity VR",
    year: "2024",
    tagline:
      "A seasonal location-based Halloween VR title with state-machine AI scares and rock-steady headset frame pacing.",
    tags: ["Unity", "C#", "AI State Machines"],
    images: [
      "/projects/horror/horror1.jpg",
      "/projects/horror/horror2.jpg",
      "/projects/horror/horror3.jpg",
      "/projects/horror/horror4.jpg",
      "/projects/horror/horror5.jpg",
    ],
    imageFit: "cover",
    glyph: "VR",
    role: "Operations & VR Game Developer · Varlive HK",
    overview:
      "A commercial location-based Unity VR horror experience built from scratch for Varlive HK's Halloween season, combining finite-state-machine AI entities, spatial audio choreography, and baked/realtime hybrid lighting tuned to hold stable headset frame rates across thousands of paying guests.",
    challenge:
      "Location-based VR venues demand dense horror atmosphere — volumetric fog, flashlights, reactive chases — without dropping below target headset frame rates, because stutter causes motion sickness and stalls venue throughput on sold-out nights.",
    solution:
      "Engineered deterministic C# finite-state-machine AI directors, aggressive draw-call batching, occlusion culling, and baked lighting budgets in Unity — while managing live venue rigs and floor networking to keep peak-hour downtime at zero.",
    metrics: [
      { label: "Throughput", value: "1,000+ Commercial Event Players" },
      { label: "Engine & AI", value: "Unity · C# Finite State Machines" },
      { label: "Floor Uptime", value: "100% Peak-Hour Rig Availability" },
    ],
    features: [
      {
        title: "Reactive Finite-State-Machine AI",
        detail:
          "Programmed C# enemy states (patrol, stalk, ambush, cooldown) triggered by player gaze, proximity, and pacing timers so encounters stay unpredictable across repeat sessions.",
      },
      {
        title: "VR Frame-Pacing & Asset Pipeline",
        detail:
          "Paired lightmap baking, GPU instancing, LOD chains, and strict occlusion culling to preserve smooth frame times inside fog-heavy corridors.",
      },
      {
        title: "Spatial Audio & Trigger Choreography",
        detail:
          "Synchronized 3D positional sound cues, flickering light rigs, and physics props with player locomotion to build dread before each scare.",
      },
      {
        title: "Multi-Bay Deployment & Live Ops",
        detail:
          "Deployed builds across multi-bay commercial VR stations and engineered rapid operator reset flows for back-to-back bookings.",
      },
    ],
  },
  {
    id: "central-market-vr",
    short: "Central Market 1841",
    title: "HK Traditional Market Museum VR",
    client: "Cultural Preservation",
    category: "vr",
    categoryLabel: "Unity VR Heritage",
    year: "2024",
    tagline:
      "Hong Kong's 1841 Central Market rebuilt as a walkable multi-hall virtual museum with archival maps and photography.",
    tags: ["Unity", "Heritage", "Environment Design"],
    images: [
      "/projects/market/market4.jpg",
      "/projects/market/market2.jpg",
      "/projects/market/market3.jpg",
      "/projects/market/market1.jpg",
    ],
    imageFit: "cover",
    glyph: "1841",
    role: "Unity VR Developer · Environment & Interaction Designer",
    overview:
      "A cultural heritage digitization project reconstructing the architectural history of Hong Kong's Central Market from 1841 onward inside a walkable Unity VR museum with curated archival map rooms, photography walls, and guided spatial storytelling.",
    challenge:
      "Historical records of 19th- and 20th-century Hong Kong markets live mostly as scattered photographs and flat floor plans, making it hard for students and visitors to feel the spatial scale and evolution of Central Market.",
    solution:
      "Designed a four-zone walkable VR exhibition in Unity pairing archival cartography, period photography (including Fan Ho's Central Market frames), and readable inspection plaques with accessible comfort locomotion.",
    metrics: [
      { label: "Archival Span", value: "1841 – Modern Central Market" },
      { label: "Exhibition Zones", value: "4 Walkable Archival Galleries" },
      { label: "Platform", value: "Unity 3D · Standalone VR Tour" },
    ],
    features: [
      {
        title: "Four Curated Archival Halls",
        detail:
          "Organized the museum into distinct wings: Main Entrance Hall, Historical Photo Gallery, Revitalization Timeline Corridor, and the 1841 Cartography Room.",
      },
      {
        title: "High-Resolution Map & Photo Plaques",
        detail:
          "Built VR gaze-and-controller inspection stations so visitors can examine 1841 maps and street photography clearly without text shimmer.",
      },
      {
        title: "Period Material & Lighting Budgets",
        detail:
          "Balanced physically based gallery lighting and high-legibility typography inside standalone VR texture-memory constraints.",
      },
      {
        title: "Comfort-First Locomotion",
        detail:
          "Added clear floor waypoint rings and smooth teleportation so first-time museum visitors of all ages explore comfortably.",
      },
    ],
  },
  {
    id: "vr-edtech",
    short: "VR Learning Modules",
    title: "Gamified VR Learning Modules",
    client: "Primary Tuition Centres",
    category: "vr",
    categoryLabel: "Unity EdTech",
    year: "2023",
    tagline:
      "Hands-on ICT and STEM lessons in Unity VR tailored for primary school tuition centres in Hong Kong.",
    tags: ["Unity", "Oculus SDK", "EdTech"],
    images: [],
    glyph: "EDU",
    role: "Unity VR Developer · EdTech Curriculum Engineer",
    overview:
      "A suite of interactive Unity VR classroom modules built with the Oculus SDK for primary school tuition centres in Hong Kong, turning abstract ICT concepts into tactile 3D puzzles designed for short 15-minute teaching blocks.",
    challenge:
      "Primary students often lose focus on textbook-heavy ICT fundamentals like logic gates, binary flow, and hardware anatomy, while teachers need zero-friction headset rotations during tight class schedules.",
    solution:
      "Built bite-sized Oculus Touch laboratories where students physically grab, wire, and test 3D computer components with instant audio-visual feedback and a single-button teacher reset flow.",
    metrics: [
      { label: "Audience", value: "Primary School Tuition Centres (HK)" },
      { label: "SDK & Engine", value: "Unity · Oculus Touch SDK" },
      { label: "Session Design", value: "15-Min Repeatable STEM Blocks" },
    ],
    features: [
      {
        title: "Tactile 3D ICT & Logic Puzzles",
        detail:
          "Replaced static worksheets with grabbable circuit blocks, data packets, and hardware modules that snap together via Oculus Touch controllers.",
      },
      {
        title: "Child-Calibrated Ergonomics",
        detail:
          "Tuned interaction reach, UI typography scale, and guided prompts for primary-school student height and first-time VR learners.",
      },
      {
        title: "Gamified Retention Loops",
        detail:
          "Added progressive checkpoints, immediate audio celebration cues, and timed challenges to raise classroom participation.",
      },
      {
        title: "One-Button Classroom Reset",
        detail:
          "Built fast teacher reset shortcuts so instructors rotate student groups across headsets without relaunching builds.",
      },
    ],
  },
  {
    id: "image-converter",
    short: "Offline Image Converter",
    title: "Secure Offline Image Converter",
    client: "Open Web Tool",
    category: "web",
    categoryLabel: "Client-Side PWA",
    year: "2025",
    tagline:
      "Batch-converts HEIC, SVG, PDF, PNG, WebP and JPG locally in the browser — files never leave the device.",
    tags: ["React", "TypeScript", "PWA"],
    images: ["/projects/image_converter_icon.png"],
    imageFit: "contain",
    glyph: "PWA",
    demoUrl: "https://ifung2020.github.io/ifungconvertor/",
    demoLabel: "Launch PWA",
    role: "Frontend & PWA Engineer",
    overview:
      "A zero-server, privacy-first Progressive Web App in React and TypeScript that batch-converts Apple HEIC photos, vector SVGs, multi-page PDFs, PNG, WebP, and JPG files entirely inside local browser memory.",
    challenge:
      "Most free web converters require uploading personal photos or internal workplace files to third-party servers with arbitrary file caps, queues, and privacy exposure.",
    solution:
      "Engineered a 100% client-side decoding and HTML5 Canvas rasterization pipeline packaged as an installable offline PWA on GitHub Pages — zero uploads, zero server latency, and instant batch export.",
    metrics: [
      { label: "Privacy Model", value: "100% Local Memory · 0 Server Uploads" },
      { label: "Supported Formats", value: "HEIC · SVG · PDF · PNG · JPG · WebP" },
      { label: "Architecture", value: "React · TypeScript · Offline PWA" },
    ],
    features: [
      {
        title: "Client-Side HEIC, SVG & PDF Decoding",
        detail:
          "Decodes Apple HEIC images, vector SVGs, and multi-page PDFs directly in browser memory using local decoders and high-DPI canvas pipelines.",
      },
      {
        title: "Zero-Upload Data Privacy",
        detail:
          "Every file stays inside local Blob and ArrayBuffer objects — safe for internal store documents and private photo libraries.",
      },
      {
        title: "Batch Queue & Compression Controls",
        detail:
          "Supports drag-and-drop multi-file conversion with configurable target formats, resolution scaling, and quality tuning.",
      },
      {
        title: "Installable Offline PWA",
        detail:
          "Cached for instant offline operation like a native utility with zero hosting overhead on GitHub Pages.",
      },
    ],
  },
];

export const EXPERIENCES: ExperienceItem[] = [
  {
    id: "decathlon",
    company: "Decathlon HK (Tuen Mun)",
    role: "Omni Sports Leader · Operations Automation",
    period: "Current",
    summary:
      "Replacing manual warehouse sorting and midnight safety log checks with unattended Google Workspace pipelines.",
    highlights: [
      "Deployed the CLP shipment workflow filtering daily incoming deliveries and customs-held cartons into sport-categorized PDF packing lists and scheduled HTML store digests.",
      "Built the store logbook watchdog with shift-report reminders, midnight multi-zone sign-out audits, and verified one-click batch sign-out controls for duty captains.",
    ],
    relatedProjectId: "clp-logistics",
  },
  {
    id: "varlive",
    company: "Varlive HK",
    role: "Operations & VR Game Developer",
    period: "1 Year",
    summary:
      "Shipped a commercial Halloween Unity VR horror attraction while maintaining zero downtime across venue rigs.",
    highlights: [
      "Built a seasonal VR horror title from scratch in Unity and C# tuned for thousands of concurrent commercial venue players.",
      "Programmed finite-state-machine AI NPC behaviors and ran live floor troubleshooting for VR hardware and networking during peak nights.",
    ],
    relatedProjectId: "vr-horror",
  },
  {
    id: "sandbox",
    company: "Sandbox VR HK",
    role: "VR Operations Leader",
    period: "1 Year",
    summary:
      "Led floor technical operations for high-volume, full-body location-based VR gaming sessions.",
    highlights: [
      "Directed a floor technical team sustaining 100% session uptime across back-to-back commercial group bookings.",
      "Diagnosed real-time tracking, networking, headset, and haptic-rig faults under strict session turnaround windows.",
    ],
  },
  {
    id: "crimelab",
    company: "CrimeLab",
    role: "LARP Host & Gamemaster",
    period: "2021 – 2022",
    summary:
      "Authored interactive scenarios and ran live multi-player narrative sessions.",
    highlights: [
      "Designed branching live-action roleplay scripts and facilitated pacing, player cues, and real-time improvisation for group bookings.",
    ],
  },
];

export const CAPABILITY_GROUPS: CapabilityGroup[] = [
  {
    id: "webar-3d",
    label: "WebAR & 3D Graphics",
    tools: ["Three.js", "MindAR", "WebRTC", "HTML5 Canvas", "Vite", "Firebase Hosting"],
    proof: "Dual-target occlusion tracking, sRGB 3D overlays, and 1080p browser capture.",
  },
  {
    id: "unity-vr",
    label: "Unity VR & Simulation",
    tools: ["Unity Engine", "C# (OOP)", "Oculus SDK", "AI State Machines", "VR Optimization"],
    proof: "Commercial horror titles, walkable heritage archives, and classroom EdTech.",
  },
  {
    id: "automation-ops",
    label: "Retail & Workflow Automation",
    tools: ["Google Apps Script", "Sheets Triggers", "PDF Pipelines", "IT & Rig Ops"],
    proof: "Unattended logistics manifests, midnight safety audits, and 100% floor uptime.",
  },
  {
    id: "web-tooling",
    label: "Web Engineering & Asset Tooling",
    tools: ["React", "Next.js", "TypeScript", "Node.js", "Python (Pillow/NumPy)", "Swift PDFKit"],
    proof: "Offline client-side PWAs, CLI print QR generators, and vector-to-WebGL pipelines.",
  },
];

export const EDUCATION = {
  school: "The Hang Seng University of Hong Kong",
  shortSchool: "HSUHK",
  degree: "BSc in Management Science & Information Management",
  graduation: "Expected Dec 2026",
  languages: "Cantonese · Mandarin · English",
};
