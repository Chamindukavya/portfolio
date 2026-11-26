import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  FolderGit2,
  Star,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { GameModalShell } from '@/src/components/ui/GameModalShell';
import { MonochromeImage } from '@/src/components/ui/MonochromeImage';
import { resolveSafeAssetUrl } from '@/src/lib/portfolioData';
import type { ProjectItem } from '@/src/types/portfolio';

interface ProjectsModalProps {
  isOpen: boolean;
  onClose: () => void;
  projects: ProjectItem[];
}

export function ProjectsModal({ isOpen, onClose, projects }: ProjectsModalProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [activeProject, setActiveProject] = useState<ProjectItem | null>(null);
  const [galleryIndex, setGalleryIndex] = useState(0);

  const categories = useMemo(() => {
    const set = new Set(projects.map((p) => p.category));
    return ['All', ...Array.from(set)];
  }, [projects]);

  const featuredProjects = useMemo(
    () => projects.filter((p) => p.featured),
    [projects]
  );

  const filteredProjects = useMemo(() => {
    if (selectedCategory === 'All') return projects;
    return projects.filter((p) => p.category === selectedCategory);
  }, [projects, selectedCategory]);

  const handleOpenProject = (project: ProjectItem) => {
    setActiveProject(project);
    setGalleryIndex(0);
  };

  const handleCloseModal = () => {
    setActiveProject(null);
    setGalleryIndex(0);
    onClose();
  };

  const activeImages = useMemo(() => {
    if (!activeProject) return [];
    const list =
      activeProject.gallery && activeProject.gallery.length > 0
        ? activeProject.gallery
        : [activeProject.thumbnail];
    return list.map((img) => resolveSafeAssetUrl(img)).filter(Boolean);
  }, [activeProject]);

  const handlePrevImage = () => {
    if (activeImages.length <= 1) return;
    setGalleryIndex((prev) => (prev - 1 + activeImages.length) % activeImages.length);
  };

  const handleNextImage = () => {
    if (activeImages.length <= 1) return;
    setGalleryIndex((prev) => (prev + 1) % activeImages.length);
  };

  return (
    <GameModalShell
      isOpen={isOpen}
      onClose={handleCloseModal}
      title={
        activeProject
          ? activeProject.title
          : 'The Research Center — Projects'
      }
      subtitle={
        activeProject
          ? `${activeProject.category} · ${activeProject.status}`
          : `Location 03 · ${projects.length} Portfolio Exhibits`
      }
      maxWidthClass="max-w-5xl"
    >
      <AnimatePresence mode="wait">
        {activeProject ? (
          /* Detailed Project Information & Multi-Image Gallery View */
          <motion.div
            key={`detail-${activeProject.id}`}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="space-y-6"
          >
            <button
              type="button"
              onClick={() => setActiveProject(null)}
              className="ink-btn inline-flex items-center gap-2 bg-white text-black px-3.5 py-2 text-xs font-bold hover:bg-black hover:text-white cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Back to Exhibition</span>
            </button>

            {/* Interactive Project Gallery */}
            <div className="border-2 border-black bg-white shadow-[5px_5px_0px_#000000]">
              <div className="relative aspect-[16/9] max-h-[380px] w-full bg-white border-b-2 border-black overflow-hidden">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={`${activeProject.id}-frame-${galleryIndex}`}
                    initial={{ opacity: 0, scale: 0.985 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.985 }}
                    transition={{ duration: 0.18 }}
                    className="h-full w-full"
                  >
                    <MonochromeImage
                      src={activeImages[galleryIndex] || resolveSafeAssetUrl(activeProject.thumbnail)}
                      alt={`${activeProject.title} gallery frame ${galleryIndex + 1}`}
                      fallbackLabel={activeProject.title}
                      className="h-full w-full"
                      imgClassName="h-full w-full object-contain bg-white"
                    />
                  </motion.div>
                </AnimatePresence>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 bg-white">
                <span className="font-mono-tabular text-xs font-bold text-black">
                  Gallery Image {activeImages.length > 0 ? galleryIndex + 1 : 0} of{' '}
                  {activeImages.length}
                </span>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handlePrevImage}
                    disabled={activeImages.length <= 1}
                    className="ink-btn inline-flex items-center gap-1 bg-white text-black px-3 py-1.5 text-xs font-bold disabled:opacity-40 hover:bg-black hover:text-white cursor-pointer"
                    aria-label="Previous project image"
                  >
                    <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                    <span>Previous</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleNextImage}
                    disabled={activeImages.length <= 1}
                    className="ink-btn inline-flex items-center gap-1 bg-white text-black px-3 py-1.5 text-xs font-bold disabled:opacity-40 hover:bg-black hover:text-white cursor-pointer"
                    aria-label="Next project image"
                  >
                    <span>Next</span>
                    <ChevronRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </div>

            {/* Full Project Breakdown */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2, delay: 0.06 }}
                className="lg:col-span-8 border-2 border-black bg-white p-5 space-y-3"
              >
                <h3 className="font-display text-lg font-extrabold text-black">
                  Project Overview
                </h3>
                <p className="text-sm sm:text-base leading-relaxed text-black/85">
                  {activeProject.description || activeProject.short_description}
                </p>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2, delay: 0.1 }}
                className="lg:col-span-4 border-2 border-black bg-white p-5 flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <div>
                    <p className="font-mono-tabular text-xs font-bold text-black/70">
                      Status
                    </p>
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
              </motion.div>
            </div>
          </motion.div>
        ) : (
          /* Main Exhibition Grid View */
          <motion.div
            key="exhibition-grid"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="space-y-7"
          >
            {/* Featured Spotlight */}
            {featuredProjects.length > 0 && (
              <section aria-labelledby="featured-projects-heading" className="space-y-3">
                <div className="flex items-center gap-2">
                  <Star className="w-4 h-4 text-black fill-black" aria-hidden="true" />
                  <h3
                    id="featured-projects-heading"
                    className="font-display text-base font-extrabold text-black"
                  >
                    Featured Exhibits
                  </h3>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {featuredProjects.map((proj, idx) => (
                    <motion.article
                      key={`featured-${proj.id}`}
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{
                        duration: 0.22,
                        delay: idx * 0.06,
                        ease: [0.16, 1, 0.3, 1],
                      }}
                      whileHover={{ y: -3 }}
                      className="border-2 border-black bg-white shadow-[4px_4px_0px_#000000] flex flex-col justify-between"
                    >
                      <div>
                        <button
                          type="button"
                          onClick={() => handleOpenProject(proj)}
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
                        <div className="p-4 space-y-2">
                          <div className="flex items-center gap-2 text-xs font-mono-tabular text-black/70">
                            <span>{proj.category}</span>
                            <span aria-hidden="true">·</span>
                            <span>{proj.status}</span>
                          </div>
                          <h4 className="font-display text-lg font-extrabold text-black">
                            {proj.title}
                          </h4>
                          <p className="text-sm text-black/80 leading-relaxed">
                            {proj.short_description}
                          </p>
                        </div>
                      </div>

                      <div className="px-4 pb-4 pt-2 border-t border-black/15 flex items-center justify-between gap-3">
                        <span className="text-xs font-mono-tabular text-black/70 truncate">
                          {proj.technologies.slice(0, 3).join(' · ')}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleOpenProject(proj)}
                          className="ink-btn shrink-0 bg-black text-white px-3.5 py-1.5 text-xs font-bold hover:bg-white hover:text-black cursor-pointer whitespace-nowrap"
                        >
                          Inspect Exhibit
                        </button>
                      </div>
                    </motion.article>
                  ))}
                </div>
              </section>
            )}

            {/* Filterable All Projects Grid */}
            <section aria-labelledby="all-projects-heading" className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 border-t-2 border-black pt-5">
                <h3
                  id="all-projects-heading"
                  className="font-display text-base font-extrabold text-black"
                >
                  All Projects
                </h3>

                <div className="flex flex-wrap items-center gap-2" role="tablist">
                  {categories.map((cat) => {
                    const active = selectedCategory === cat;
                    return (
                      <button
                        key={cat}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => setSelectedCategory(cat)}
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

              <div key={selectedCategory} className="grid grid-cols-1 md:grid-cols-3 gap-5">
                {filteredProjects.map((proj, idx) => (
                  <motion.article
                    key={proj.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      duration: 0.2,
                      delay: 0.05 + idx * 0.05,
                      ease: [0.16, 1, 0.3, 1],
                    }}
                    whileHover={{ y: -2 }}
                    className="border-2 border-black bg-white flex flex-col justify-between"
                  >
                    <div>
                      <button
                        type="button"
                        onClick={() => handleOpenProject(proj)}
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
                      <span className="text-xs font-mono-tabular text-black/70 truncate">
                        {proj.technologies.slice(0, 2).join(' · ')}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleOpenProject(proj)}
                        className="ink-btn shrink-0 bg-white text-black px-3 py-1.5 text-xs font-bold hover:bg-black hover:text-white cursor-pointer"
                      >
                        Details
                      </button>
                    </div>
                  </motion.article>
                ))}
              </div>
            </section>
          </motion.div>
        )}
      </AnimatePresence>
    </GameModalShell>
  );
}
