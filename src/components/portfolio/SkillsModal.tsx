import { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { GameModalShell } from '@/src/components/ui/GameModalShell';
import { ModalMotionBlock, ModalMotionGroup } from '@/src/components/ui/ModalMotion';
import type { SkillItem } from '@/src/types/portfolio';

interface SkillsModalProps {
  isOpen: boolean;
  onClose: () => void;
  skills: SkillItem[];
}

const ORDERED_CATEGORIES = [
  'Programming Languages',
  'Frontend Development',
  'Backend Development',
  'Databases',
  'Cloud and DevOps',
  'AI and Machine Learning',
  'Tools and Technologies',
];

export function SkillsModal({ isOpen, onClose, skills }: SkillsModalProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');

  const categories = useMemo(() => {
    const present = new Set(skills.map((s) => s.category));
    const ordered = ORDERED_CATEGORIES.filter((c) => present.has(c));
    present.forEach((c) => {
      if (!ordered.includes(c)) ordered.push(c);
    });
    return ordered;
  }, [skills]);

  const visibleCategories =
    selectedCategory === 'All'
      ? categories
      : categories.filter((c) => c === selectedCategory);

  return (
    <GameModalShell
      isOpen={isOpen}
      onClose={onClose}
      title="The Workshop — Technical Skills"
      subtitle={`Location 02 · ${skills.length} Skills across ${categories.length} Engineering Disciplines`}
      maxWidthClass="max-w-4xl"
    >
      <ModalMotionGroup className="space-y-6">
        {/* Interactive Category Filter Bar */}
        <ModalMotionBlock>
          <div
            className="flex flex-wrap items-center gap-2 border-b-2 border-black pb-4"
            role="tablist"
            aria-label="Filter skills by category"
          >
            <button
              type="button"
              role="tab"
              aria-selected={selectedCategory === 'All'}
              onClick={() => setSelectedCategory('All')}
              className={`px-3 py-1.5 text-xs font-bold border-2 border-black transition-colors cursor-pointer whitespace-nowrap ${
                selectedCategory === 'All'
                  ? 'bg-black text-white'
                  : 'bg-white text-black hover:bg-black hover:text-white'
              }`}
            >
              All ({skills.length})
            </button>
            {categories.map((cat) => {
              const count = skills.filter((s) => s.category === cat).length;
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3 py-1.5 text-xs font-bold border-2 border-black transition-colors cursor-pointer whitespace-nowrap ${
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
        </ModalMotionBlock>

        {/* Grouped Skill Cards */}
        <div
          key={selectedCategory}
          className="grid grid-cols-1 md:grid-cols-2 gap-5"
        >
          {visibleCategories.map((category, catIdx) => {
            const items = skills.filter((s) => s.category === category);
            return (
              <motion.section
                key={category}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.22,
                  delay: Math.min(catIdx * 0.05, 0.25),
                  ease: [0.16, 1, 0.3, 1],
                }}
                whileHover={{ y: -2 }}
                className="border-2 border-black bg-white p-5 shadow-[4px_4px_0px_#000000]"
              >
                <div className="flex items-baseline justify-between gap-3 border-b-2 border-black pb-2.5 mb-4">
                  <h3 className="font-display text-base font-extrabold text-black">
                    {category}
                  </h3>
                  <span className="font-mono-tabular text-xs text-black/70">
                    {items.length} tools
                  </span>
                </div>

                <ul className="space-y-3.5">
                  {items.map((skill, sIdx) => (
                    <li key={skill.id} className="space-y-1.5">
                      <div className="flex items-center justify-between gap-3 text-sm">
                        <span className="font-semibold text-black">{skill.name}</span>
                        <span className="font-mono-tabular text-xs font-bold text-black">
                          {skill.proficiency}%
                        </span>
                      </div>
                      <div
                        className="h-2.5 w-full border border-black bg-white overflow-hidden"
                        role="progressbar"
                        aria-valuenow={skill.proficiency}
                        aria-valuemin={0}
                        aria-valuemax={100}
                        aria-label={`${skill.name} proficiency`}
                      >
                        <motion.div
                          initial={{ scaleX: 0 }}
                          animate={{ scaleX: 1 }}
                          transition={{
                            duration: 0.38,
                            delay: 0.08 + Math.min(catIdx * 0.05 + sIdx * 0.03, 0.3),
                            ease: [0.16, 1, 0.3, 1],
                          }}
                          className="h-full bg-black origin-left"
                          style={{ width: `${skill.proficiency}%` }}
                        />
                      </div>
                    </li>
                  ))}
                </ul>
              </motion.section>
            );
          })}
        </div>
      </ModalMotionGroup>
    </GameModalShell>
  );
}
