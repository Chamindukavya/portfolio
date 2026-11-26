import { useMemo, useState, type FormEvent } from 'react';
import {
  ArrowLeft,
  Briefcase,
  Check,
  ChevronLeft,
  ChevronRight,
  Compass,
  Copy,
  Download,
  ExternalLink,
  FolderGit2,
  GraduationCap,
  Mail,
  MapPin,
  Menu,
  Send,
  Star,
  X,
} from 'lucide-react';
import { GameModalShell } from '@/src/components/ui/GameModalShell';
import { MonochromeImage } from '@/src/components/ui/MonochromeImage';
import { resolveSafeAssetUrl } from '@/src/lib/portfolioData';
import type { PortfolioDataBundle, ProjectItem } from '@/src/types/portfolio';

interface QuickPortfolioViewProps {
  data: PortfolioDataBundle;
  onBackToHome: () => void;
  onEnterGame: () => void;
}

const ORDERED_SKILL_CATEGORIES = [
  'Programming Languages',
  'Frontend Development',
  'Backend Development',
  'Databases',
  'Cloud and DevOps',
  'AI and Machine Learning',
  'Tools and Technologies',
];

export function QuickPortfolioView({
  data,
  onBackToHome,
  onEnterGame,
}: QuickPortfolioViewProps) {
  const { profile, projects, skills, experience, education, socials } = data;

  const [selectedSkillCat, setSelectedSkillCat] = useState<string>('All');
  const [selectedProjectCat, setSelectedProjectCat] = useState<string>('All');
  const [activeProject, setActiveProject] = useState<ProjectItem | null>(null);
  const [galleryIndex, setGalleryIndex] = useState(0);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const emailSocial = socials.find((s) => s.platform === 'email');
  const contactEmail = emailSocial?.label || 'ckchamindukavya@gmail.com';
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [name, setName] = useState('');
  const [senderEmail, setSenderEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [submittedNote, setSubmittedNote] = useState<string | null>(null);

  const skillCategories = useMemo(() => {
    const present = new Set(skills.map((s) => s.category));
    const ordered = ORDERED_SKILL_CATEGORIES.filter((c) => present.has(c));
    present.forEach((c) => {
      if (!ordered.includes(c)) ordered.push(c);
    });
    return ordered;
  }, [skills]);

  const visibleSkillCategories =
    selectedSkillCat === 'All'
      ? skillCategories
      : skillCategories.filter((c) => c === selectedSkillCat);

  const projectCategories = useMemo(() => {
    const set = new Set(projects.map((p) => p.category));
    return ['All', ...Array.from(set)];
  }, [projects]);

  const featuredProjects = useMemo(
    () => projects.filter((p) => p.featured),
    [projects]
  );

  const filteredProjects = useMemo(() => {
    if (selectedProjectCat === 'All') return projects;
    return projects.filter((p) => p.category === selectedProjectCat);
  }, [projects, selectedProjectCat]);

  const activeImages = useMemo(() => {
    if (!activeProject) return [];
    const list =
      activeProject.gallery && activeProject.gallery.length > 0
        ? activeProject.gallery
        : [activeProject.thumbnail];
    return list.map((img) => resolveSafeAssetUrl(img)).filter(Boolean);
  }, [activeProject]);

  const scrollToSection = (id: string) => {
    setMobileMenuOpen(false);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(contactEmail);
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 2000);
    } catch {
      setCopiedEmail(false);
    }
  };

  const handleContactSubmit = (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setSubmittedNote(null);

    if (!name.trim() || !senderEmail.trim() || !message.trim()) {
      setFormError('Please fill in your name, email address, and message.');
      return;
    }

    const emailSubject = encodeURIComponent(
      subject.trim() || `Portfolio Inquiry from ${name.trim()}`
    );
    const emailBody = encodeURIComponent(
      `Name: ${name.trim()}\nEmail: ${senderEmail.trim()}\n\n${message.trim()}`
    );

    window.location.href = `mailto:${contactEmail}?subject=${emailSubject}&body=${emailBody}`;
    setSubmittedNote(
      `Your email client has been prepared to send to ${contactEmail}. You can also copy the address directly.`
    );
    setName('');
    setSenderEmail('');
    setSubject('');
    setMessage('');
  };

  return (
    <div className="min-h-screen w-full bg-ink-grid text-black">
      {/* Clean 3-Zone Sticky Header + Mobile Hamburger Drawer */}
      <header className="sticky top-0 z-40 w-full border-b-2 border-black bg-white px-4 sm:px-6 py-3.5">
        <div className="mx-auto max-w-6xl flex items-center justify-between gap-4 sm:gap-8">
          <button
            type="button"
            onClick={onBackToHome}
            className="font-display text-base sm:text-lg font-extrabold tracking-tight text-black hover:underline underline-offset-4 whitespace-nowrap shrink-0 cursor-pointer"
          >
            CHAMINDU.EXE
          </button>

          <nav
            aria-label="Portfolio sections"
            className="hidden md:flex items-center gap-6 text-sm font-medium text-black"
          >
            <button
              type="button"
              onClick={() => scrollToSection('section-about')}
              className="hover:underline underline-offset-4 whitespace-nowrap shrink-0 cursor-pointer"
            >
              About
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('section-skills')}
              className="hover:underline underline-offset-4 whitespace-nowrap shrink-0 cursor-pointer"
            >
              Skills
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('section-projects')}
              className="hover:underline underline-offset-4 whitespace-nowrap shrink-0 cursor-pointer"
            >
              Projects
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('section-academy')}
              className="hover:underline underline-offset-4 whitespace-nowrap shrink-0 cursor-pointer"
            >
              Experience
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('section-contact')}
              className="hover:underline underline-offset-4 whitespace-nowrap shrink-0 cursor-pointer"
            >
              Contact
            </button>
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onEnterGame}
              className="hidden md:inline-flex ink-btn items-center gap-1.5 bg-black text-white px-4 py-2 text-xs font-bold whitespace-nowrap shrink-0 hover:bg-white hover:text-black cursor-pointer"
            >
              <Compass className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Play 2D Game</span>
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-expanded={mobileMenuOpen}
              aria-controls="portfolio-mobile-menu"
              aria-label={mobileMenuOpen ? 'Close section menu' : 'Open section menu'}
              className="md:hidden ink-btn inline-flex items-center justify-center bg-white text-black p-2.5 hover:bg-black hover:text-white cursor-pointer"
            >
              {mobileMenuOpen ? (
                <X className="w-5 h-5" aria-hidden="true" />
              ) : (
                <Menu className="w-5 h-5" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <nav
            id="portfolio-mobile-menu"
            aria-label="Mobile portfolio sections"
            className="md:hidden mt-3.5 border-t-2 border-black pt-3 flex flex-col gap-2 bg-white"
          >
            <button
              type="button"
              onClick={() => scrollToSection('section-about')}
              className="w-full text-left border-2 border-black bg-white px-4 py-2.5 text-sm font-bold text-black hover:bg-black hover:text-white cursor-pointer"
            >
              01. About Me
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('section-skills')}
              className="w-full text-left border-2 border-black bg-white px-4 py-2.5 text-sm font-bold text-black hover:bg-black hover:text-white cursor-pointer"
            >
              02. Technical Skills
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('section-projects')}
              className="w-full text-left border-2 border-black bg-white px-4 py-2.5 text-sm font-bold text-black hover:bg-black hover:text-white cursor-pointer"
            >
              03. Projects
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('section-academy')}
              className="w-full text-left border-2 border-black bg-white px-4 py-2.5 text-sm font-bold text-black hover:bg-black hover:text-white cursor-pointer"
            >
              04. Education &amp; Experience
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('section-contact')}
              className="w-full text-left border-2 border-black bg-white px-4 py-2.5 text-sm font-bold text-black hover:bg-black hover:text-white cursor-pointer"
            >
              05. Contact
            </button>
            <div className="grid grid-cols-2 gap-2 pt-1">
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onBackToHome();
                }}
                className="border-2 border-black bg-white px-3 py-2.5 text-xs font-bold text-black hover:bg-black hover:text-white cursor-pointer"
              >
                Home Screen
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onEnterGame();
                }}
                className="border-2 border-black bg-black px-3 py-2.5 text-xs font-bold text-white hover:bg-white hover:text-black cursor-pointer inline-flex items-center justify-center gap-1.5"
              >
                <Compass className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Play 2D Game</span>
              </button>
            </div>
          </nav>
        )}
      </header>

      <main className="mx-auto max-w-6xl px-4 sm:px-6 py-8 sm:py-12 space-y-14">
        {/* Back Breadcrumb & Mobile Section Jump Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b-2 border-black pb-4 bg-white p-4">
          <button
            type="button"
            onClick={onBackToHome}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-black hover:underline underline-offset-4 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Back to Title Screen</span>
          </button>
          <p className="font-mono-tabular text-xs text-black/75">
            Direct Portfolio Mode · Excel-Driven Content
          </p>
        </div>

        {/* 01. ABOUT ME */}
        <section id="section-about" aria-labelledby="qp-about-title" className="scroll-mt-24 space-y-6">
          <div className="border-b-2 border-black pb-2 flex items-baseline justify-between gap-4">
            <h1 id="qp-about-title" className="font-display text-2xl sm:text-3xl font-extrabold text-black">
              01. About Me
            </h1>
            <span className="font-mono-tabular text-xs text-black/70">The Starting Point</span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            <div className="lg:col-span-4 border-2 border-black bg-white p-3 shadow-[5px_5px_0px_#000000]">
              <MonochromeImage
                src={resolveSafeAssetUrl(profile.profile_image)}
                alt={`Monochrome portrait of ${profile.name}`}
                fallbackLabel={profile.name}
                className="aspect-square w-full h-full"
                imgClassName="h-full w-full object-cover"
              />
            </div>

            <div className="lg:col-span-8 border-2 border-black bg-white p-6 sm:p-8 shadow-[5px_5px_0px_#000000] flex flex-col justify-between gap-6">
              <div className="space-y-3">
                <div className="flex flex-wrap items-center gap-2 text-xs font-mono-tabular text-black/75">
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
                    {profile.location}
                  </span>
                  {profile.is_sample && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span>Sample Portfolio Profile</span>
                    </>
                  )}
                </div>

                <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-black">
                  {profile.name}
                </h2>
                <p className="text-base font-bold text-black/85">
                  {profile.professional_title}
                </p>
                <p className="text-sm italic border-y border-black/20 py-2.5 text-black">
                  &ldquo;{profile.introduction}&rdquo;
                </p>
                <p className="text-sm sm:text-base leading-relaxed text-black/85">
                  {profile.biography}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-black/20">
                <div>
                  <h3 className="font-display text-sm font-extrabold text-black mb-2">
                    Career Interests
                  </h3>
                  <ul className="space-y-1 text-xs sm:text-sm text-black/85">
                    {profile.career_interests.map((item) => (
                      <li key={item}>— {item}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h3 className="font-display text-sm font-extrabold text-black mb-2">
                    Personal Interests
                  </h3>
                  <ul className="space-y-1 text-xs sm:text-sm text-black/85">
                    {profile.personal_interests.map((item) => (
                      <li key={item}>— {item}</li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <a
                  href={profile.cv_file}
                  download
                  className="ink-btn inline-flex items-center gap-2 bg-black text-white px-4 py-2.5 text-xs font-bold hover:bg-white hover:text-black"
                >
                  <Download className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Download CV</span>
                </a>
                <button
                  type="button"
                  onClick={() => scrollToSection('section-contact')}
                  className="ink-btn inline-flex items-center gap-2 bg-white text-black px-4 py-2.5 text-xs font-bold hover:bg-black hover:text-white cursor-pointer"
                >
                  <Mail className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Get in Touch</span>
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* 02. TECHNICAL SKILLS */}
        <section id="section-skills" aria-labelledby="qp-skills-title" className="scroll-mt-24 space-y-6">
          <div className="border-b-2 border-black pb-2 flex items-baseline justify-between gap-4">
            <h2 id="qp-skills-title" className="font-display text-2xl sm:text-3xl font-extrabold text-black">
              02. Technical Skills
            </h2>
            <span className="font-mono-tabular text-xs text-black/70">The Workshop</span>
          </div>

          <div
            className="flex flex-wrap items-center gap-2"
            role="tablist"
            aria-label="Filter skills by category"
          >
            <button
              type="button"
              role="tab"
              aria-selected={selectedSkillCat === 'All'}
              onClick={() => setSelectedSkillCat('All')}
              className={`px-3 py-1.5 text-xs font-bold border-2 border-black cursor-pointer whitespace-nowrap ${
                selectedSkillCat === 'All'
                  ? 'bg-black text-white'
                  : 'bg-white text-black hover:bg-black hover:text-white'
              }`}
            >
              All ({skills.length})
            </button>
            {skillCategories.map((cat) => {
              const count = skills.filter((s) => s.category === cat).length;
              const active = selectedSkillCat === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSelectedSkillCat(cat)}
                  className={`px-3 py-1.5 text-xs font-bold border-2 border-black cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-black text-white'
                      : 'bg-white text-black hover:bg-black hover:text-white'
                  }`}
                >
                  {cat} ({count})
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {visibleSkillCategories.map((category) => {
              const items = skills.filter((s) => s.category === category);
              return (
                <div
                  key={category}
                  className="border-2 border-black bg-white p-5 shadow-[4px_4px_0px_#000000]"
                >
                  <div className="flex items-baseline justify-between gap-3 border-b-2 border-black pb-2.5 mb-4">
                    <h3 className="font-display text-base font-extrabold text-black">
                      {category}
                    </h3>
                    <span className="font-mono-tabular text-xs text-black/70">
                      {items.length}
                    </span>
                  </div>
                  <ul className="space-y-3">
                    {items.map((skill) => (
                      <li key={skill.id} className="space-y-1">
                        <div className="flex items-center justify-between gap-2 text-sm">
                          <span className="font-semibold text-black">{skill.name}</span>
                          <span className="font-mono-tabular text-xs font-bold text-black">
                            {skill.proficiency}%
                          </span>
                        </div>
                        <div className="h-2 w-full border border-black bg-white">
                          <div className="h-full bg-black" style={{ width: `${skill.proficiency}%` }} />
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
        </section>

        {/* 03. PROJECTS */}
        <section id="section-projects" aria-labelledby="qp-projects-title" className="scroll-mt-24 space-y-6">
          <div className="border-b-2 border-black pb-2 flex items-baseline justify-between gap-4">
            <h2 id="qp-projects-title" className="font-display text-2xl sm:text-3xl font-extrabold text-black">
              03. Projects
            </h2>
            <span className="font-mono-tabular text-xs text-black/70">The Research Center</span>
          </div>

          {featuredProjects.length > 0 && (
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <Star className="w-4 h-4 text-black fill-black" aria-hidden="true" />
                <h3 className="font-display text-base font-extrabold text-black">
                  Featured Exhibits
                </h3>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {featuredProjects.map((proj) => (
                  <article
                    key={`qp-feat-${proj.id}`}
                    className="border-2 border-black bg-white shadow-[5px_5px_0px_#000000] flex flex-col justify-between"
                  >
                    <div>
                      <button
                        type="button"
                        onClick={() => {
                          setActiveProject(proj);
                          setGalleryIndex(0);
                        }}
                        className="block w-full text-left border-b-2 border-black aspect-[4/3] overflow-hidden cursor-pointer group"
                      >
                        <MonochromeImage
                          src={resolveSafeAssetUrl(proj.thumbnail)}
                          alt={`${proj.title} preview`}
                          fallbackLabel={proj.title}
                          className="h-full w-full"
                          imgClassName="h-full w-full object-cover transition-transform duration-200 group-hover:scale-[1.03]"
                        />
                      </button>
                      <div className="p-5 space-y-2">
                        <p className="font-mono-tabular text-xs text-black/70">
                          {proj.category} · {proj.status}
                        </p>
                        <h4 className="font-display text-xl font-extrabold text-black">
                          {proj.title}
                        </h4>
                        <p className="text-sm text-black/80 leading-relaxed">
                          {proj.short_description}
                        </p>
                      </div>
                    </div>
                    <div className="px-5 pb-5 pt-3 border-t border-black/15 flex items-center justify-between gap-3">
                      <span className="font-mono-tabular text-xs text-black/70 truncate">
                        {proj.technologies.slice(0, 3).join(' · ')}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setActiveProject(proj);
                          setGalleryIndex(0);
                        }}
                        className="ink-btn shrink-0 bg-black text-white px-3.5 py-2 text-xs font-bold hover:bg-white hover:text-black cursor-pointer whitespace-nowrap"
                      >
                        Inspect Exhibit
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <h3 className="font-display text-base font-extrabold text-black">All Projects</h3>
            <div className="flex flex-wrap items-center gap-2" role="tablist">
              {projectCategories.map((cat) => {
                const active = selectedProjectCat === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setSelectedProjectCat(cat)}
                    className={`px-3 py-1.5 text-xs font-bold border-2 border-black cursor-pointer whitespace-nowrap ${
                      active
                        ? 'bg-black text-white'
                        : 'bg-white text-black hover:bg-black hover:text-white'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {filteredProjects.map((proj) => (
              <article
                key={`qp-all-${proj.id}`}
                className="border-2 border-black bg-white shadow-[4px_4px_0px_#000000] flex flex-col justify-between"
              >
                <div>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveProject(proj);
                      setGalleryIndex(0);
                    }}
                    className="block w-full text-left border-b-2 border-black aspect-[4/3] overflow-hidden cursor-pointer group"
                  >
                    <MonochromeImage
                      src={resolveSafeAssetUrl(proj.thumbnail)}
                      alt={`${proj.title} thumbnail`}
                      fallbackLabel={proj.title}
                      className="h-full w-full"
                      imgClassName="h-full w-full object-cover transition-transform duration-200 group-hover:scale-[1.03]"
                    />
                  </button>
                  <div className="p-4 space-y-1.5">
                    <p className="font-mono-tabular text-xs text-black/70">
                      {proj.category} · {proj.status}
                    </p>
                    <h4 className="font-display text-base font-extrabold text-black">
                      {proj.title}
                    </h4>
                    <p className="text-xs sm:text-sm text-black/80 leading-relaxed">
                      {proj.short_description}
                    </p>
                  </div>
                </div>
                <div className="p-4 pt-2 border-t border-black/15 flex items-center justify-between gap-2">
                  <span className="font-mono-tabular text-xs text-black/70 truncate">
                    {proj.technologies.slice(0, 2).join(' · ')}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveProject(proj);
                      setGalleryIndex(0);
                    }}
                    className="ink-btn shrink-0 bg-white text-black px-3 py-1.5 text-xs font-bold hover:bg-black hover:text-white cursor-pointer"
                  >
                    Details
                  </button>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* 04. EDUCATION & EXPERIENCE */}
        <section id="section-academy" aria-labelledby="qp-academy-title" className="scroll-mt-24 space-y-6">
          <div className="border-b-2 border-black pb-2 flex items-baseline justify-between gap-4">
            <h2 id="qp-academy-title" className="font-display text-2xl sm:text-3xl font-extrabold text-black">
              04. Education &amp; Experience
            </h2>
            <span className="font-mono-tabular text-xs text-black/70">The Academy</span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div className="flex items-center gap-2 border-b-2 border-black pb-2">
                <Briefcase className="w-5 h-5 text-black" aria-hidden="true" />
                <h3 className="font-display text-lg font-extrabold text-black">Experience</h3>
              </div>
              {experience.map((exp) => (
                <article
                  key={`qp-exp-${exp.id}`}
                  className="border-2 border-black bg-white p-5 shadow-[4px_4px_0px_#000000] space-y-3"
                >
                  <div>
                    <p className="font-mono-tabular text-xs text-black/75">
                      {exp.start_date} — {exp.end_date} · {exp.employment_type}
                    </p>
                    <h4 className="font-display text-lg font-extrabold text-black mt-1">
                      {exp.position}
                    </h4>
                    <p className="text-sm font-bold text-black/85">{exp.company}</p>
                  </div>
                  <p className="text-sm leading-relaxed text-black/85">{exp.description}</p>
                  {exp.responsibilities.length > 0 && (
                    <ul className="space-y-1.5 border-t border-black/20 pt-3 text-xs sm:text-sm text-black/85">
                      {exp.responsibilities.map((resp, idx) => (
                        <li key={idx}>— {resp}</li>
                      ))}
                    </ul>
                  )}
                  {exp.technologies.length > 0 && (
                    <p className="font-mono-tabular text-xs text-black/70 border-t border-black/20 pt-2.5">
                      {exp.technologies.join(' · ')}
                    </p>
                  )}
                </article>
              ))}
            </div>

            <div className="space-y-4">
              <div className="flex items-center gap-2 border-b-2 border-black pb-2">
                <GraduationCap className="w-5 h-5 text-black" aria-hidden="true" />
                <h3 className="font-display text-lg font-extrabold text-black">Education</h3>
              </div>
              {education.map((edu) => (
                <article
                  key={`qp-edu-${edu.id}`}
                  className="border-2 border-black bg-white p-5 shadow-[4px_4px_0px_#000000] space-y-3"
                >
                  <div>
                    <p className="font-mono-tabular text-xs text-black/75">
                      {edu.start_date} — {edu.end_date}
                    </p>
                    <h4 className="font-display text-lg font-extrabold text-black mt-1">
                      {edu.degree}
                    </h4>
                    <p className="text-sm font-bold text-black/85">{edu.institution}</p>
                    {edu.field && (
                      <p className="text-xs font-medium text-black/75 mt-0.5">
                        Field: {edu.field}
                      </p>
                    )}
                  </div>
                  <p className="text-sm leading-relaxed text-black/85">{edu.description}</p>
                  {edu.achievements && edu.achievements.length > 0 && (
                    <ul className="space-y-1.5 border-t border-black/20 pt-3 text-xs sm:text-sm text-black/85">
                      {edu.achievements.map((item, idx) => (
                        <li key={idx}>— {item}</li>
                      ))}
                    </ul>
                  )}
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* 05. CONTACT */}
        <section id="section-contact" aria-labelledby="qp-contact-title" className="scroll-mt-24 space-y-6">
          <div className="border-b-2 border-black pb-2 flex items-baseline justify-between gap-4">
            <h2 id="qp-contact-title" className="font-display text-2xl sm:text-3xl font-extrabold text-black">
              05. Contact
            </h2>
            <span className="font-mono-tabular text-xs text-black/70">The Communication Center</span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-5 border-2 border-black bg-white p-5 shadow-[4px_4px_0px_#000000] space-y-4">
              <h3 className="font-display text-base font-extrabold text-black">
                Direct Channels
              </h3>

              <div className="border-2 border-black p-3 bg-white space-y-2">
                <p className="font-mono-tabular text-xs text-black/70">Email</p>
                <a
                  href={`mailto:${contactEmail}`}
                  className="block text-sm font-bold text-black underline underline-offset-4 break-all"
                >
                  {contactEmail}
                </a>
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  className="ink-btn inline-flex items-center gap-1.5 bg-white text-black px-3 py-1.5 text-xs font-bold hover:bg-black hover:text-white cursor-pointer"
                >
                  {copiedEmail ? (
                    <>
                      <Check className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Copy Email</span>
                    </>
                  )}
                </button>
              </div>

              <div className="space-y-2">
                <p className="font-mono-tabular text-xs font-bold text-black/70">
                  Social Profiles
                </p>
                <ul className="space-y-2">
                  {socials
                    .filter((s) => s.platform !== 'email')
                    .map((social) => (
                      <li key={social.platform}>
                        <a
                          href={social.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="ink-btn w-full flex items-center justify-between gap-2 bg-white text-black px-3.5 py-2.5 text-xs font-bold hover:bg-black hover:text-white"
                        >
                          <span className="capitalize">{social.label}</span>
                          <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        </a>
                      </li>
                    ))}
                </ul>
              </div>

              <div className="pt-2 border-t-2 border-black">
                <a
                  href={profile.cv_file}
                  download
                  className="ink-btn w-full inline-flex items-center justify-center gap-2 bg-black text-white px-4 py-3 text-xs font-bold hover:bg-white hover:text-black"
                >
                  <Download className="w-4 h-4" aria-hidden="true" />
                  <span>Download CV (PDF)</span>
                </a>
              </div>
            </div>

            <div className="lg:col-span-7">
              <form
                onSubmit={handleContactSubmit}
                noValidate
                className="border-2 border-black bg-white p-5 shadow-[4px_4px_0px_#000000] space-y-4"
              >
                <div className="flex items-center gap-2 border-b-2 border-black pb-2.5">
                  <Mail className="w-5 h-5 text-black" aria-hidden="true" />
                  <h3 className="font-display text-base font-extrabold text-black">
                    Send a Message
                  </h3>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <label className="block space-y-1.5">
                    <span className="text-xs font-bold text-black">Your Name *</span>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Alex Mercer"
                      className="w-full border-2 border-black bg-white px-3 py-2 text-sm text-black placeholder:text-black/40"
                    />
                  </label>
                  <label className="block space-y-1.5">
                    <span className="text-xs font-bold text-black">Your Email *</span>
                    <input
                      type="email"
                      required
                      value={senderEmail}
                      onChange={(e) => setSenderEmail(e.target.value)}
                      placeholder="alex@company.com"
                      className="w-full border-2 border-black bg-white px-3 py-2 text-sm text-black placeholder:text-black/40"
                    />
                  </label>
                </div>

                <label className="block space-y-1.5">
                  <span className="text-xs font-bold text-black">Subject</span>
                  <input
                    type="text"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder="Engineering opportunity or collaboration"
                    className="w-full border-2 border-black bg-white px-3 py-2 text-sm text-black placeholder:text-black/40"
                  />
                </label>

                <label className="block space-y-1.5">
                  <span className="text-xs font-bold text-black">Message *</span>
                  <textarea
                    rows={4}
                    required
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Write your message here..."
                    className="w-full border-2 border-black bg-white px-3 py-2 text-sm text-black placeholder:text-black/40 resize-y"
                  />
                </label>

                {formError && (
                  <p role="alert" className="border-2 border-black bg-white px-3 py-2 text-xs font-bold text-black">
                    {formError}
                  </p>
                )}
                {submittedNote && (
                  <p role="status" className="border-2 border-black bg-black text-white px-3 py-2 text-xs font-medium">
                    {submittedNote}
                  </p>
                )}

                <div className="flex justify-end">
                  <button
                    type="submit"
                    className="ink-btn inline-flex items-center gap-2 bg-black text-white px-5 py-2.5 text-xs font-bold hover:bg-white hover:text-black cursor-pointer"
                  >
                    <Send className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Send Message</span>
                  </button>
                </div>
              </form>
            </div>
          </div>
        </section>
      </main>

      {/* Project Detail & Multi-Image Gallery Modal */}
      <GameModalShell
        isOpen={Boolean(activeProject)}
        onClose={() => setActiveProject(null)}
        title={activeProject?.title || ''}
        subtitle={
          activeProject ? `${activeProject.category} · ${activeProject.status}` : undefined
        }
        maxWidthClass="max-w-4xl"
      >
        {activeProject && (
          <div className="space-y-6">
            <div className="border-2 border-black bg-white shadow-[5px_5px_0px_#000000]">
              <div className="relative aspect-[16/9] max-h-[380px] w-full bg-white border-b-2 border-black overflow-hidden">
                <MonochromeImage
                  src={activeImages[galleryIndex] || resolveSafeAssetUrl(activeProject.thumbnail)}
                  alt={`${activeProject.title} gallery frame ${galleryIndex + 1}`}
                  fallbackLabel={activeProject.title}
                  className="h-full w-full"
                  imgClassName="h-full w-full object-contain bg-white"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 bg-white">
                <span className="font-mono-tabular text-xs font-bold text-black">
                  Gallery Image {activeImages.length > 0 ? galleryIndex + 1 : 0} of{' '}
                  {activeImages.length}
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setGalleryIndex((prev) => (prev - 1 + activeImages.length) % activeImages.length)
                    }
                    disabled={activeImages.length <= 1}
                    className="ink-btn inline-flex items-center gap-1 bg-white text-black px-3 py-1.5 text-xs font-bold disabled:opacity-40 hover:bg-black hover:text-white cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                    <span>Previous</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setGalleryIndex((prev) => (prev + 1) % activeImages.length)}
                    disabled={activeImages.length <= 1}
                    className="ink-btn inline-flex items-center gap-1 bg-white text-black px-3 py-1.5 text-xs font-bold disabled:opacity-40 hover:bg-black hover:text-white cursor-pointer"
                  >
                    <span>Next</span>
                    <ChevronRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-8 border-2 border-black bg-white p-5 space-y-3">
                <h3 className="font-display text-lg font-extrabold text-black">
                  Project Overview
                </h3>
                <p className="text-sm sm:text-base leading-relaxed text-black/85">
                  {activeProject.description || activeProject.short_description}
                </p>
              </div>
              <div className="lg:col-span-4 border-2 border-black bg-white p-5 flex flex-col justify-between gap-4">
                <div className="space-y-3">
                  <div>
                    <p className="font-mono-tabular text-xs font-bold text-black/70">Status</p>
                    <p className="text-sm font-bold text-black">{activeProject.status}</p>
                  </div>
                  <div className="border-t border-black/20 pt-3">
                    <p className="font-mono-tabular text-xs font-bold text-black/70 mb-1">
                      Technologies Used
                    </p>
                    <p className="text-sm font-medium text-black leading-relaxed">
                      {activeProject.technologies.join(' · ')}
                    </p>
                  </div>
                </div>
                <div className="flex flex-col gap-2.5 pt-2 border-t border-black/20">
                  {activeProject.github_url && (
                    <a
                      href={activeProject.github_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="ink-btn inline-flex items-center justify-center gap-2 bg-white text-black px-4 py-2.5 text-xs font-bold hover:bg-black hover:text-white"
                    >
                      <FolderGit2 className="w-4 h-4" aria-hidden="true" />
                      <span>GitHub Repository</span>
                    </a>
                  )}
                  {activeProject.demo_url && (
                    <a
                      href={activeProject.demo_url}
                      target={activeProject.demo_url.startsWith('http') ? '_blank' : undefined}
                      rel={activeProject.demo_url.startsWith('http') ? 'noopener noreferrer' : undefined}
                      className="ink-btn inline-flex items-center justify-center gap-2 bg-black text-white px-4 py-2.5 text-xs font-bold hover:bg-white hover:text-black"
                    >
                      <ExternalLink className="w-4 h-4" aria-hidden="true" />
                      <span>Live Demo</span>
                    </a>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </GameModalShell>
    </div>
  );
}
