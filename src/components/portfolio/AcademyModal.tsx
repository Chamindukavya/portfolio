import { Briefcase, GraduationCap } from 'lucide-react';
import { motion } from 'motion/react';
import { GameModalShell } from '@/src/components/ui/GameModalShell';
import { ModalMotionGroup } from '@/src/components/ui/ModalMotion';
import type { EducationItem, ExperienceItem } from '@/src/types/portfolio';

interface AcademyModalProps {
  isOpen: boolean;
  onClose: () => void;
  experience: ExperienceItem[];
  education: EducationItem[];
}

export function AcademyModal({
  isOpen,
  onClose,
  experience,
  education,
}: AcademyModalProps) {
  return (
    <GameModalShell
      isOpen={isOpen}
      onClose={onClose}
      title="The Academy — Education & Experience"
      subtitle="Location 04 · University Studies & Engineering History"
      maxWidthClass="max-w-4xl"
    >
      <ModalMotionGroup className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Experience Timeline */}
        <section aria-labelledby="experience-heading" className="space-y-4">
          <div className="flex items-center gap-2 border-b-2 border-black pb-2.5">
            <Briefcase className="w-5 h-5 text-black" aria-hidden="true" />
            <h3 id="experience-heading" className="font-display text-lg font-extrabold text-black">
              Experience
            </h3>
          </div>

          <div className="space-y-4">
            {experience.map((exp, idx) => (
              <motion.article
                key={exp.id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{
                  duration: 0.22,
                  delay: 0.05 + idx * 0.06,
                  ease: [0.16, 1, 0.3, 1],
                }}
                whileHover={{ y: -2 }}
                className="border-2 border-black bg-white p-5 shadow-[4px_4px_0px_#000000] space-y-3"
              >
                <div>
                  <p className="font-mono-tabular text-xs text-black/75">
                    {exp.start_date} — {exp.end_date} · {exp.employment_type}
                  </p>
                  <h4 className="font-display text-base sm:text-lg font-extrabold text-black mt-1">
                    {exp.position}
                  </h4>
                  <p className="text-sm font-bold text-black/85">{exp.company}</p>
                </div>

                <p className="text-sm leading-relaxed text-black/85">
                  {exp.description}
                </p>

                {exp.responsibilities.length > 0 && (
                  <ul className="space-y-1.5 border-t border-black/20 pt-3 text-xs sm:text-sm text-black/85">
                    {exp.responsibilities.map((resp, rIdx) => (
                      <li key={rIdx} className="flex items-start gap-2">
                        <span className="font-mono-tabular font-bold" aria-hidden="true">
                          —
                        </span>
                        <span>{resp}</span>
                      </li>
                    ))}
                  </ul>
                )}

                {exp.technologies.length > 0 && (
                  <p className="font-mono-tabular text-xs text-black/70 border-t border-black/20 pt-2.5">
                    {exp.technologies.join(' · ')}
                  </p>
                )}
              </motion.article>
            ))}
          </div>
        </section>

        {/* Education Timeline */}
        <section aria-labelledby="education-heading" className="space-y-4">
          <div className="flex items-center gap-2 border-b-2 border-black pb-2.5">
            <GraduationCap className="w-5 h-5 text-black" aria-hidden="true" />
            <h3 id="education-heading" className="font-display text-lg font-extrabold text-black">
              Education
            </h3>
          </div>

          <div className="space-y-4">
            {education.map((edu, idx) => (
              <motion.article
                key={edu.id}
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{
                  duration: 0.22,
                  delay: 0.08 + idx * 0.06,
                  ease: [0.16, 1, 0.3, 1],
                }}
                whileHover={{ y: -2 }}
                className="border-2 border-black bg-white p-5 shadow-[4px_4px_0px_#000000] space-y-3"
              >
                <div>
                  <p className="font-mono-tabular text-xs text-black/75">
                    {edu.start_date} — {edu.end_date}
                  </p>
                  <h4 className="font-display text-base sm:text-lg font-extrabold text-black mt-1">
                    {edu.degree}
                  </h4>
                  <p className="text-sm font-bold text-black/85">{edu.institution}</p>
                  {edu.field && (
                    <p className="text-xs font-medium text-black/75 mt-0.5">
                      Field: {edu.field}
                    </p>
                  )}
                </div>

                <p className="text-sm leading-relaxed text-black/85">
                  {edu.description}
                </p>

                {edu.achievements && edu.achievements.length > 0 && (
                  <ul className="space-y-1.5 border-t border-black/20 pt-3 text-xs sm:text-sm text-black/85">
                    {edu.achievements.map((item, aIdx) => (
                      <li key={aIdx} className="flex items-start gap-2">
                        <span className="font-mono-tabular font-bold" aria-hidden="true">
                          —
                        </span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </motion.article>
            ))}
          </div>
        </section>
      </ModalMotionGroup>
    </GameModalShell>
  );
}
