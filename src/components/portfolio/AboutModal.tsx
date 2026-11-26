import { ArrowRight, Download, MapPin } from 'lucide-react';
import { motion } from 'motion/react';
import { GameModalShell } from '@/src/components/ui/GameModalShell';
import { ModalMotionBlock, ModalMotionGroup } from '@/src/components/ui/ModalMotion';
import { MonochromeImage } from '@/src/components/ui/MonochromeImage';
import { resolveSafeAssetUrl } from '@/src/lib/portfolioData';
import type { LocationId } from '@/src/types/game';
import type { ProfileData } from '@/src/types/portfolio';

interface AboutModalProps {
  isOpen: boolean;
  onClose: () => void;
  profile: ProfileData;
  onJumpToLocation: (locationId: LocationId) => void;
}

export function AboutModal({
  isOpen,
  onClose,
  profile,
  onJumpToLocation,
}: AboutModalProps) {
  return (
    <GameModalShell
      isOpen={isOpen}
      onClose={onClose}
      title="The Starting Point — About Me"
      subtitle="Location 01 · Personal Profile & Background"
      maxWidthClass="max-w-3xl"
    >
      <ModalMotionGroup className="space-y-6">
        {/* Profile Header Split */}
        <ModalMotionBlock>
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-6 items-stretch">
            <motion.div
              whileHover={{ y: -2 }}
              transition={{ duration: 0.16 }}
              className="sm:col-span-4 border-2 border-black bg-white p-2 shadow-[4px_4px_0px_#000000]"
            >
              <MonochromeImage
                src={resolveSafeAssetUrl(profile.profile_image)}
                alt={`Monochrome portrait of ${profile.name}`}
                fallbackLabel={profile.name}
                className="aspect-square w-full"
                imgClassName="h-full w-full object-cover"
              />
            </motion.div>

            <div className="sm:col-span-8 flex flex-col justify-between gap-4 border-2 border-black bg-white p-5">
              <div>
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
                <h3 className="font-display text-2xl sm:text-3xl font-extrabold text-black mt-1">
                  {profile.name}
                </h3>
                <p className="text-sm font-bold text-black/85 mt-1">
                  {profile.professional_title}
                </p>
                <p className="mt-3 text-sm italic border-y border-black/20 py-2 text-black">
                  &ldquo;{profile.introduction}&rdquo;
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <a
                  href={profile.cv_file}
                  download
                  className="ink-btn inline-flex items-center gap-2 bg-black text-white px-4 py-2 text-xs font-bold hover:bg-white hover:text-black whitespace-nowrap"
                >
                  <Download className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Download CV</span>
                </a>
                <button
                  type="button"
                  onClick={() => onJumpToLocation('projects')}
                  className="ink-btn inline-flex items-center gap-2 bg-white text-black px-4 py-2 text-xs font-bold hover:bg-black hover:text-white cursor-pointer whitespace-nowrap"
                >
                  <span>View Projects</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        </ModalMotionBlock>

        {/* Short Biography */}
        <ModalMotionBlock>
          <section aria-labelledby="bio-heading" className="border-2 border-black bg-white p-5">
            <h4 id="bio-heading" className="font-display text-base font-extrabold text-black mb-2">
              Biography
            </h4>
            <p className="text-sm sm:text-base leading-relaxed text-black/85">
              {profile.biography}
            </p>
          </section>
        </ModalMotionBlock>

        {/* Career & Personal Interests */}
        <ModalMotionBlock>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <section aria-labelledby="career-interests" className="border-2 border-black bg-white p-5">
              <h4
                id="career-interests"
                className="font-display text-base font-extrabold text-black border-b border-black/20 pb-2 mb-3"
              >
                Career Interests
              </h4>
              <ul className="space-y-2 text-sm text-black/85">
                {profile.career_interests.map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <span className="font-mono-tabular font-bold text-black" aria-hidden="true">
                      —
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </section>

            <section aria-labelledby="personal-interests" className="border-2 border-black bg-white p-5">
              <h4
                id="personal-interests"
                className="font-display text-base font-extrabold text-black border-b border-black/20 pb-2 mb-3"
              >
                Personal Interests
              </h4>
              <ul className="space-y-2 text-sm text-black/85">
                {profile.personal_interests.map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <span className="font-mono-tabular font-bold text-black" aria-hidden="true">
                      —
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </section>
          </div>
        </ModalMotionBlock>
      </ModalMotionGroup>
    </GameModalShell>
  );
}
