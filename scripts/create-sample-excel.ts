import ExcelJS from 'exceljs';
import fs from 'fs';
import path from 'path';

const ROOT = process.cwd();
const EXCEL_DIR = path.join(ROOT, 'excel');
const PUBLIC_IMAGES_DIR = path.join(ROOT, 'public', 'images');
const PUBLIC_CV_DIR = path.join(ROOT, 'public', 'cv');
const SRC_ASSETS_IMAGES = path.join(ROOT, 'src', 'assets', 'images');

function ensureDir(dir: string) {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

function copyGeneratedAssetIfPresent(prefix: string, targetRelPath: string) {
  const targetFull = path.join(PUBLIC_IMAGES_DIR, targetRelPath);
  ensureDir(path.dirname(targetFull));
  if (!fs.existsSync(SRC_ASSETS_IMAGES)) return;
  const files = fs.readdirSync(SRC_ASSETS_IMAGES);
  const match = files.find((f) => f.startsWith(prefix) && /\.(jpg|jpeg|png|webp)$/i.test(f));
  if (match) {
    fs.copyFileSync(path.join(SRC_ASSETS_IMAGES, match), targetFull);
    console.log(`Copied asset ${match} -> public/images/${targetRelPath}`);
  }
}

function createValidMinimalPdf(outputPath: string) {
  ensureDir(path.dirname(outputPath));
  const lines = [
    'CHAMINDU KAVYA',
    'Full-Stack Software Developer & Creative Builder',
    'Email: ckchamindukavya@gmail.com  |  Portfolio: CHAMINDU.EXE',
    '------------------------------------------------------------------------',
    'SUMMARY (Sample CV Document)',
    'Developer focused on full-stack TypeScript web applications, interactive',
    '2D web graphics, and applied machine learning tooling.',
    '',
    'TECHNICAL SKILLS',
    '- Languages: TypeScript, JavaScript, Python, Java, SQL',
    '- Frontend: React, Next.js, Tailwind CSS, Phaser 3, Framer Motion',
    '- Backend & Data: Node.js, Express, FastAPI, PostgreSQL, Redis',
    '- Cloud & Tooling: Docker, Git, GitHub Actions, Vercel, Linux',
    '',
    'SELECTED SAMPLE PROJECTS',
    '1. CKDU Clinical Analytics Portal - Healthcare ML visualization dashboard',
    '2. Developer Island Engine - Monochrome Phaser 3 + React adventure engine',
    '3. DevFlow Pipeline CLI - Deterministic CI/CD workflow visualizer',
    '',
    'EDUCATION & EXPERIENCE (Sample Entries)',
    '- B.Sc. (Hons) in Computer Science / Software Engineering (Sample Entry)',
    '- Full-Stack Software Engineering Intern - Sample Studio Lab',
    '',
    'Note: Replace this file at public/cv/chamindu-cv.pdf with your final PDF CV.',
  ];

  const streamContent = [
    'BT',
    '/F1 16 Tf',
    '54 748 Td',
    `(${lines[0]}) Tj`,
    '/F1 11 Tf',
    '0 -20 Td',
    `(${lines[1]}) Tj`,
    '/F1 9 Tf',
    '0 -16 Td',
    `(${lines[2]}) Tj`,
    '0 -16 Td',
    `(${lines[3]}) Tj`,
    ...lines.slice(4).map((line) => {
      const escaped = line.replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)');
      return `0 -15 Td (${escaped}) Tj`;
    }),
    'ET',
  ].join('\n');

  const objects: string[] = [];
  objects.push('1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n');
  objects.push('2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n');
  objects.push(
    '3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>\nendobj\n'
  );
  objects.push(
    `4 0 obj\n<< /Length ${Buffer.byteLength(streamContent, 'utf8')} >>\nstream\n${streamContent}\nendstream\nendobj\n`
  );
  objects.push(
    '5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Courier >>\nendobj\n'
  );

  let pdf = '%PDF-1.4\n';
  const offsets: number[] = [0];
  for (const obj of objects) {
    offsets.push(Buffer.byteLength(pdf, 'utf8'));
    pdf += obj;
  }
  const xrefStart = Buffer.byteLength(pdf, 'utf8');
  pdf += `xref\n0 ${objects.length + 1}\n`;
  pdf += '0000000000 65535 f \n';
  for (let i = 1; i <= objects.length; i++) {
    pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF\n`;

  fs.writeFileSync(outputPath, pdf, 'utf8');
  console.log(`Generated sample CV PDF at public/cv/chamindu-cv.pdf`);
}

function addStyledSheet(
  workbook: ExcelJS.Workbook,
  name: string,
  headers: string[],
  rows: Array<Array<string | number | boolean>>
) {
  const sheet = workbook.addWorksheet(name);
  sheet.addRow(headers);
  const headerRow = sheet.getRow(1);
  headerRow.font = { bold: true, color: { argb: 'FFFFFFFF' } };
  headerRow.fill = {
    type: 'pattern',
    pattern: 'solid',
    fgColor: { argb: 'FF000000' },
  };
  for (const row of rows) {
    sheet.addRow(row);
  }
  sheet.columns.forEach((col) => {
    col.width = 24;
  });
}

async function main() {
  ensureDir(EXCEL_DIR);
  ensureDir(PUBLIC_IMAGES_DIR);
  ensureDir(PUBLIC_CV_DIR);

  // Copy generated monochrome assets into public/images/ so Excel relative paths resolve cleanly
  copyGeneratedAssetIfPresent('profile_avatar', 'profile/chamindu-avatar.jpg');
  copyGeneratedAssetIfPresent('project_ckdu_preview', 'projects/ckdu-cover.jpg');
  copyGeneratedAssetIfPresent('project_island_engine', 'projects/island-engine-cover.jpg');
  copyGeneratedAssetIfPresent('project_devflow_cli', 'projects/devflow-cover.jpg');
  copyGeneratedAssetIfPresent('landing_island_map', 'projects/island-map-sketch.jpg');

  // Create valid downloadable CV PDF
  createValidMinimalPdf(path.join(PUBLIC_CV_DIR, 'chamindu-cv.pdf'));

  const workbook = new ExcelJS.Workbook();
  workbook.creator = 'CHAMINDU.EXE Portfolio System';
  workbook.created = new Date();

  // Sheet 1: Profile
  addStyledSheet(
    workbook,
    'Profile',
    [
      'name',
      'professional_title',
      'introduction',
      'biography',
      'location',
      'profile_image',
      'cv_file',
      'career_interests',
      'personal_interests',
      'is_sample',
    ],
    [
      [
        'Chamindu Kavya',
        'Full-Stack Developer & Interactive Systems Builder',
        'A developer. A builder. An explorer.',
        'I design and build full-stack web software, interactive 2D web experiences, and practical AI-assisted tools. This world is powered directly by a single Excel workbook so every project, skill, and milestone stays clean and data-driven.',
        'Colombo, Sri Lanka',
        'profile/chamindu-avatar.jpg',
        '/cv/chamindu-cv.pdf',
        'Full-Stack Architecture, Interactive 2D Web Engines, Applied Machine Learning, Developer Tooling',
        'Indie 2D Adventure Games, Monochrome Ink Illustration, Mechanical Keyboards, Open-Source Systems',
        true,
      ],
    ]
  );

  // Sheet 2: Projects
  addStyledSheet(
    workbook,
    'Projects',
    [
      'id',
      'title',
      'category',
      'short_description',
      'description',
      'technologies',
      'thumbnail',
      'gallery',
      'github_url',
      'demo_url',
      'featured',
      'status',
      'display_order',
      'is_sample',
    ],
    [
      [
        'ckdu-diagnostic-portal',
        'CKDU Clinical Screening Portal (Sample)',
        'AI & HealthTech',
        'Sample Project: Machine learning risk-screening dashboard for clinical biomarker waveforms and patient triage.',
        'Sample demonstration project illustrating a clinical decision-support interface. Built to visualize longitudinal patient markers, surface model risk explanations clearly for clinicians, and export structured diagnostic summaries.',
        'TypeScript, React, Python, FastAPI, Scikit-learn, Tailwind CSS',
        'projects/ckdu-cover.jpg',
        'projects/ckdu-cover.jpg,projects/devflow-cover.jpg',
        'https://github.com/chamindu',
        'https://github.com/chamindu',
        true,
        'Sample Case Study',
        1,
        true,
      ],
      [
        'developer-island-engine',
        'CHAMINDU.EXE World Engine',
        '2D Game & Web',
        'Top-down monochrome 2D adventure portfolio engine combining Phaser 3 physics with an Excel-driven React UI.',
        'An interactive browser world built around a clean event bus connecting Phaser 3 arcade physics, procedural monochrome ink textures, distance-based proximity prompts, minimap fast-travel, and an ExcelJS content pipeline.',
        'TypeScript, Phaser 3, React, Tailwind CSS, ExcelJS, Motion',
        'projects/island-engine-cover.jpg',
        'projects/island-engine-cover.jpg,projects/island-map-sketch.jpg',
        'https://github.com/chamindu',
        '/',
        true,
        'Live Interactive',
        2,
        false,
      ],
      [
        'devflow-pipeline-cli',
        'DevFlow Build Visualizer (Sample)',
        'Developer Tools',
        'Sample Project: Monochrome node graph and CLI runner for inspecting local CI/CD build stages.',
        'Sample demonstration project showcasing a deterministic build-graph visualizer. Parses pipeline manifests into crisp step-by-step diagrams with zero external clutter so engineers can inspect container build stages offline.',
        'Node.js, TypeScript, Docker, GitHub Actions, Ink CLI',
        'projects/devflow-cover.jpg',
        'projects/devflow-cover.jpg,projects/ckdu-cover.jpg',
        'https://github.com/chamindu',
        '',
        false,
        'Sample Prototype',
        3,
        true,
      ],
    ]
  );

  // Sheet 3: Skills
  addStyledSheet(
    workbook,
    'Skills',
    ['id', 'name', 'category', 'proficiency', 'icon', 'display_order'],
    [
      ['sk-ts', 'TypeScript', 'Programming Languages', 92, 'code', 1],
      ['sk-js', 'JavaScript (ES2024)', 'Programming Languages', 92, 'code', 2],
      ['sk-py', 'Python', 'Programming Languages', 86, 'terminal', 3],
      ['sk-java', 'Java', 'Programming Languages', 78, 'cpu', 4],

      ['sk-react', 'React & Next.js', 'Frontend Development', 92, 'layout', 5],
      ['sk-tw', 'Tailwind CSS', 'Frontend Development', 90, 'palette', 6],
      ['sk-phaser', 'Phaser 3 (2D WebGL/Canvas)', 'Frontend Development', 84, 'gamepad', 7],
      ['sk-motion', 'Framer Motion', 'Frontend Development', 85, 'sparkles', 8],

      ['sk-node', 'Node.js & Express', 'Backend Development', 88, 'server', 9],
      ['sk-fastapi', 'FastAPI', 'Backend Development', 82, 'zap', 10],
      ['sk-rest', 'REST & WebSocket APIs', 'Backend Development', 86, 'network', 11],

      ['sk-pg', 'PostgreSQL', 'Databases', 84, 'database', 12],
      ['sk-mongo', 'MongoDB', 'Databases', 78, 'database', 13],
      ['sk-redis', 'Redis', 'Databases', 74, 'layers', 14],

      ['sk-docker', 'Docker', 'Cloud and DevOps', 80, 'box', 15],
      ['sk-vercel', 'Vercel & CI/CD', 'Cloud and DevOps', 86, 'cloud', 16],
      ['sk-linux', 'Linux & Nginx', 'Cloud and DevOps', 78, 'terminal', 17],

      ['sk-ml', 'Scikit-Learn & Pandas', 'AI and Machine Learning', 80, 'brain', 18],
      ['sk-genai', 'Applied LLM Integrations', 'AI and Machine Learning', 84, 'bot', 19],

      ['sk-git', 'Git & GitHub', 'Tools and Technologies', 92, 'git-branch', 20],
      ['sk-exceljs', 'ExcelJS Data Pipelines', 'Tools and Technologies', 88, 'table', 21],
      ['sk-figma', 'Figma & Systems Design', 'Tools and Technologies', 82, 'pen-tool', 22],
    ]
  );

  // Sheet 4: Experience
  addStyledSheet(
    workbook,
    'Experience',
    [
      'id',
      'company',
      'position',
      'employment_type',
      'start_date',
      'end_date',
      'description',
      'responsibilities',
      'technologies',
      'is_sample',
    ],
    [
      [
        'exp-sample-1',
        'Sample Digital Product Lab',
        'Full-Stack Software Engineering Intern (Sample)',
        'Internship',
        '2025-05',
        '2025-11',
        'Sample entry demonstrating timeline layout. Collaborated on internal web dashboards, API endpoints, and automated testing workflows.',
        'Built responsive React modules with strict TypeScript contracts | Implemented REST endpoints and data validation schemas | Automated Excel-to-JSON reporting exports',
        'TypeScript, React, Node.js, PostgreSQL, Docker',
        true,
      ],
      [
        'exp-sample-2',
        'Independent Freelance & Open Source',
        'Software Builder (Sample)',
        'Part-Time / Projects',
        '2024-01',
        'Present',
        'Sample entry demonstrating project-based engineering work focused on web tools and interactive interfaces.',
        'Designed monochrome UI systems and accessible React component libraries | Built 2D browser interactions using Phaser 3 and HTML5 Canvas | Maintained clean documentation and CI deployment scripts',
        'Next.js, Phaser 3, Tailwind CSS, Python, Vercel',
        true,
      ],
    ]
  );

  // Sheet 5: Education
  addStyledSheet(
    workbook,
    'Education',
    [
      'id',
      'institution',
      'degree',
      'field',
      'start_date',
      'end_date',
      'description',
      'achievements',
      'is_sample',
    ],
    [
      [
        'edu-sample-1',
        'University of Computing & Technology (Sample)',
        'B.Sc. (Hons) Undergraduate Degree (Sample)',
        'Software Engineering & Computer Science',
        '2022',
        '2026',
        'Sample academic entry illustrating the Academy timeline. Coursework spanning algorithms, software architecture, database systems, and machine learning.',
        'Capstone focus on interactive web software and clinical data tooling | Active participant in university builder hackathons (Sample)',
        true,
      ],
    ]
  );

  // Sheet 6: Socials
  addStyledSheet(
    workbook,
    'Socials',
    ['platform', 'label', 'url', 'display_order'],
    [
      ['email', 'ckchamindukavya@gmail.com', 'mailto:ckchamindukavya@gmail.com', 1],
      ['github', 'GitHub', 'https://github.com/chamindu', 2],
      ['linkedin', 'LinkedIn', 'https://www.linkedin.com/in/chamindu', 3],
      ['x', 'X / Twitter', 'https://x.com', 4],
    ]
  );

  const outPath = path.join(EXCEL_DIR, 'portfolio-data.xlsx');
  await workbook.xlsx.writeFile(outPath);
  console.log(`Created sample Excel workbook at ${outPath}`);
}

main().catch((err) => {
  console.error('Failed to create sample Excel workbook:', err);
  process.exit(1);
});
