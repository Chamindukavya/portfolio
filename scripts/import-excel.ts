import ExcelJS from 'exceljs';
import fs from 'fs';
import path from 'path';

const ROOT = process.cwd();
const EXCEL_PATH = path.join(ROOT, 'excel', 'portfolio-data.xlsx');
const OUTPUT_DIR = path.join(ROOT, 'data', 'generated');
const PUBLIC_IMAGES_DIR = path.join(ROOT, 'public', 'images');

interface SheetSpec {
  name: string;
  requiredColumns: string[];
}

const SHEET_SPECS: SheetSpec[] = [
  {
    name: 'Profile',
    requiredColumns: [
      'name',
      'professional_title',
      'introduction',
      'biography',
      'location',
      'profile_image',
      'cv_file',
    ],
  },
  {
    name: 'Projects',
    requiredColumns: [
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
    ],
  },
  {
    name: 'Skills',
    requiredColumns: ['id', 'name', 'category', 'proficiency', 'icon', 'display_order'],
  },
  {
    name: 'Experience',
    requiredColumns: [
      'id',
      'company',
      'position',
      'employment_type',
      'start_date',
      'end_date',
      'description',
      'responsibilities',
      'technologies',
    ],
  },
  {
    name: 'Education',
    requiredColumns: [
      'id',
      'institution',
      'degree',
      'field',
      'start_date',
      'end_date',
      'description',
    ],
  },
  {
    name: 'Socials',
    requiredColumns: ['platform', 'label', 'url', 'display_order'],
  },
];

function cellToString(val: ExcelJS.CellValue): string {
  if (val === null || val === undefined) return '';
  if (typeof val === 'object') {
    if ('text' in val && typeof val.text === 'string') return val.text.trim();
    if ('hyperlink' in val && typeof val.hyperlink === 'string') return val.hyperlink.trim();
    if ('richText' in val && Array.isArray(val.richText)) {
      return val.richText.map((r) => r.text).join('').trim();
    }
    if ('result' in val && val.result !== undefined) return String(val.result).trim();
  }
  return String(val).trim();
}

function cellToBoolean(val: ExcelJS.CellValue): boolean {
  if (typeof val === 'boolean') return val;
  const str = cellToString(val).toLowerCase();
  return str === 'true' || str === '1' || str === 'yes';
}

function cellToNumber(val: ExcelJS.CellValue, fallback: number): number {
  if (typeof val === 'number' && !Number.isNaN(val)) return val;
  const parsed = Number(cellToString(val));
  return Number.isFinite(parsed) ? parsed : fallback;
}

function splitList(raw: string, separator = ','): string[] {
  if (!raw) return [];
  return raw
    .split(separator)
    .map((item) => item.trim())
    .filter(Boolean);
}

function isValidUrlOrPath(raw: string): boolean {
  if (!raw) return true; // optional empty allowed when field is optional
  if (raw.startsWith('/')) return true;
  if (raw.startsWith('mailto:')) return /^mailto:[^\s@]+@[^\s@]+\.[^\s@]+$/.test(raw);
  try {
    const parsed = new URL(raw);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

function resolvePublicImage(relPath: string, warnings: string[], context: string): string {
  const cleaned = relPath.trim();
  if (!cleaned) return '';
  if (cleaned.startsWith('http://') || cleaned.startsWith('https://') || cleaned.startsWith('/')) {
    return cleaned;
  }
  const normalized = cleaned.replace(/^images\//, '');
  const fullPath = path.join(PUBLIC_IMAGES_DIR, normalized);
  if (!fs.existsSync(fullPath)) {
    warnings.push(
      `[Image Warning] ${context}: "${cleaned}" was not found at public/images/${normalized}. A monochrome fallback will render.`
    );
  }
  return `/images/${normalized}`;
}

function readSheetRows(
  workbook: ExcelJS.Workbook,
  spec: SheetSpec,
  errors: string[]
): Record<string, ExcelJS.CellValue>[] {
  const sheet = workbook.getWorksheet(spec.name);
  if (!sheet) {
    errors.push(`Missing required worksheet "${spec.name}".`);
    return [];
  }

  const headerRow = sheet.getRow(1);
  const colIndexByName = new Map<string, number>();

  headerRow.eachCell((cell, colNumber) => {
    const key = cellToString(cell.value).toLowerCase();
    if (key) colIndexByName.set(key, colNumber);
  });

  const missingCols = spec.requiredColumns.filter((col) => !colIndexByName.has(col.toLowerCase()));
  if (missingCols.length > 0) {
    errors.push(
      `Worksheet "${spec.name}" is missing required columns: ${missingCols.join(', ')}.`
    );
    return [];
  }

  const rows: Record<string, ExcelJS.CellValue>[] = [];
  for (let r = 2; r <= sheet.rowCount; r++) {
    const row = sheet.getRow(r);
    let hasValue = false;
    const record: Record<string, ExcelJS.CellValue> = {};
    colIndexByName.forEach((colNumber, colName) => {
      const value = row.getCell(colNumber).value;
      if (cellToString(value) !== '') {
        hasValue = true;
      }
      record[colName] = value;
    });
    if (hasValue) {
      rows.push(record);
    }
  }
  return rows;
}

async function importExcel() {
  if (!fs.existsSync(EXCEL_PATH)) {
    console.error(`ERROR: Excel workbook not found at ${EXCEL_PATH}`);
    console.error('Run "npm run create:excel" first or place your portfolio-data.xlsx in /excel/.');
    process.exit(1);
  }

  const workbook = new ExcelJS.Workbook();
  await workbook.xlsx.readFile(EXCEL_PATH);

  const errors: string[] = [];
  const warnings: string[] = [];

  const profileRows = readSheetRows(workbook, SHEET_SPECS[0], errors);
  const projectRows = readSheetRows(workbook, SHEET_SPECS[1], errors);
  const skillRows = readSheetRows(workbook, SHEET_SPECS[2], errors);
  const experienceRows = readSheetRows(workbook, SHEET_SPECS[3], errors);
  const educationRows = readSheetRows(workbook, SHEET_SPECS[4], errors);
  const socialRows = readSheetRows(workbook, SHEET_SPECS[5], errors);

  if (profileRows.length === 0 && errors.length === 0) {
    errors.push('Worksheet "Profile" must contain at least 1 data row.');
  }

  if (errors.length > 0) {
    console.error('\nExcel Validation Failed:');
    errors.forEach((e) => console.error(`  - ${e}`));
    process.exit(1);
  }

  // Transform Profile
  const p = profileRows[0];
  const profileName = cellToString(p.name);
  const profileTitle = cellToString(p.professional_title);
  if (!profileName || !profileTitle) {
    errors.push('Profile row 2 requires both "name" and "professional_title".');
  }
  const profile = {
    name: profileName,
    professional_title: profileTitle,
    introduction: cellToString(p.introduction),
    biography: cellToString(p.biography),
    location: cellToString(p.location),
    profile_image: resolvePublicImage(cellToString(p.profile_image), warnings, 'Profile.profile_image'),
    cv_file: cellToString(p.cv_file) || '/cv/chamindu-cv.pdf',
    career_interests: splitList(cellToString(p.career_interests)),
    personal_interests: splitList(cellToString(p.personal_interests)),
    is_sample: cellToBoolean(p.is_sample),
  };

  // Transform Projects
  const projects = projectRows.map((row, idx) => {
    const id = cellToString(row.id) || `project-${idx + 1}`;
    const title = cellToString(row.title);
    if (!title) {
      errors.push(`Projects row ${idx + 2} is missing required "title".`);
    }
    const githubUrl = cellToString(row.github_url);
    const demoUrl = cellToString(row.demo_url);
    if (!isValidUrlOrPath(githubUrl)) {
      errors.push(`Projects "${id}" has invalid github_url: "${githubUrl}".`);
    }
    if (!isValidUrlOrPath(demoUrl)) {
      errors.push(`Projects "${id}" has invalid demo_url: "${demoUrl}".`);
    }
    const galleryRaw = splitList(cellToString(row.gallery));
    return {
      id,
      title,
      category: cellToString(row.category) || 'Software',
      short_description: cellToString(row.short_description),
      description: cellToString(row.description),
      technologies: splitList(cellToString(row.technologies)),
      thumbnail: resolvePublicImage(cellToString(row.thumbnail), warnings, `Projects.${id}.thumbnail`),
      gallery: galleryRaw.map((img, gIdx) =>
        resolvePublicImage(img, warnings, `Projects.${id}.gallery[${gIdx}]`)
      ),
      github_url: githubUrl,
      demo_url: demoUrl,
      featured: cellToBoolean(row.featured),
      status: cellToString(row.status) || 'Completed',
      display_order: cellToNumber(row.display_order, idx + 1),
      is_sample: cellToBoolean(row.is_sample),
    };
  }).sort((a, b) => a.display_order - b.display_order);

  // Transform Skills
  const skills = skillRows.map((row, idx) => {
    const id = cellToString(row.id) || `skill-${idx + 1}`;
    const name = cellToString(row.name);
    if (!name) {
      errors.push(`Skills row ${idx + 2} is missing required "name".`);
    }
    return {
      id,
      name,
      category: cellToString(row.category) || 'Tools and Technologies',
      proficiency: Math.max(0, Math.min(100, cellToNumber(row.proficiency, 75))),
      icon: cellToString(row.icon) || 'code',
      display_order: cellToNumber(row.display_order, idx + 1),
    };
  }).sort((a, b) => a.display_order - b.display_order);

  // Transform Experience
  const experience = experienceRows.map((row, idx) => {
    const id = cellToString(row.id) || `exp-${idx + 1}`;
    const company = cellToString(row.company);
    const position = cellToString(row.position);
    if (!company || !position) {
      errors.push(`Experience row ${idx + 2} requires both "company" and "position".`);
    }
    return {
      id,
      company,
      position,
      employment_type: cellToString(row.employment_type) || 'Full-Time',
      start_date: cellToString(row.start_date),
      end_date: cellToString(row.end_date) || 'Present',
      description: cellToString(row.description),
      responsibilities: splitList(cellToString(row.responsibilities), '|'),
      technologies: splitList(cellToString(row.technologies)),
      is_sample: cellToBoolean(row.is_sample),
    };
  });

  // Transform Education
  const education = educationRows.map((row, idx) => {
    const id = cellToString(row.id) || `edu-${idx + 1}`;
    const institution = cellToString(row.institution);
    const degree = cellToString(row.degree);
    if (!institution || !degree) {
      errors.push(`Education row ${idx + 2} requires both "institution" and "degree".`);
    }
    return {
      id,
      institution,
      degree,
      field: cellToString(row.field),
      start_date: cellToString(row.start_date),
      end_date: cellToString(row.end_date),
      description: cellToString(row.description),
      achievements: splitList(cellToString(row.achievements), '|'),
      is_sample: cellToBoolean(row.is_sample),
    };
  });

  // Transform Socials
  const socials = socialRows.map((row, idx) => {
    const platform = cellToString(row.platform).toLowerCase();
    const label = cellToString(row.label);
    const url = cellToString(row.url);
    if (!platform || !url) {
      errors.push(`Socials row ${idx + 2} requires "platform" and "url".`);
    }
    if (!isValidUrlOrPath(url)) {
      errors.push(`Socials "${platform}" has invalid URL: "${url}".`);
    }
    return {
      platform,
      label: label || platform,
      url,
      display_order: cellToNumber(row.display_order, idx + 1),
    };
  }).sort((a, b) => a.display_order - b.display_order);

  if (errors.length > 0) {
    console.error('\nExcel Content Validation Failed:');
    errors.forEach((e) => console.error(`  - ${e}`));
    process.exit(1);
  }

  if (!fs.existsSync(OUTPUT_DIR)) {
    fs.mkdirSync(OUTPUT_DIR, { recursive: true });
  }

  const files: Array<[string, unknown]> = [
    ['profile.json', profile],
    ['projects.json', projects],
    ['skills.json', skills],
    ['experience.json', experience],
    ['education.json', education],
    ['socials.json', socials],
  ];

  for (const [filename, data] of files) {
    fs.writeFileSync(
      path.join(OUTPUT_DIR, filename),
      JSON.stringify(data, null, 2) + '\n',
      'utf8'
    );
  }

  if (warnings.length > 0) {
    console.warn('\nWarnings:');
    warnings.forEach((w) => console.warn(`  - ${w}`));
  }

  console.log('\nExcel import completed successfully:');
  console.log(`  - Profile: ${profile.name}`);
  console.log(`  - Projects: ${projects.length}`);
  console.log(`  - Skills: ${skills.length}`);
  console.log(`  - Experience: ${experience.length}`);
  console.log(`  - Education: ${education.length}`);
  console.log(`  - Socials: ${socials.length}`);
  console.log(`  - Output: ${OUTPUT_DIR}`);
}

importExcel().catch((err) => {
  console.error('Unexpected error during Excel import:', err);
  process.exit(1);
});
