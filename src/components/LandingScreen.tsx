import { useState } from "react";
import { motion } from "motion/react";
import { ArrowRight, Download, MapPin, Menu, X } from "lucide-react";
import { MonochromeImage } from "@/src/components/ui/MonochromeImage";
import { resolveSafeAssetUrl } from "@/src/lib/portfolioData";
import type { ProfileData } from "@/src/types/portfolio";

interface LandingScreenProps {
  profile: ProfileData;
  onStartExploring: () => void;
  onQuickPortfolio: () => void;
  onContactMe: () => void;
}

export function LandingScreen({
  profile,
  onStartExploring,
  onQuickPortfolio,
  onContactMe,
}: LandingScreenProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const scrollToAbout = () => {
    setMobileMenuOpen(false);
    const el = document.getElementById("home-about-me");
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <div className="min-h-screen w-full bg-ink-grid text-black flex flex-col justify-between">
      {/* Clean 3-zone top bar + mobile hamburger drawer */}
      <header className="relative z-40 w-full border-b-2 border-black bg-white px-4 sm:px-6 py-4">
        <div className="mx-auto max-w-6xl flex items-center justify-between gap-4 sm:gap-8">
          <span className="font-display text-sm sm:text-base md:text-lg font-extrabold tracking-tight text-black whitespace-nowrap">
            CHAMINDU.EXE
          </span>
          <nav
            aria-label="Landing quick links"
            className="hidden md:flex items-center gap-6 text-sm font-medium text-black"
          >
            <button
              type="button"
              onClick={scrollToAbout}
              className="hover:underline underline-offset-4 whitespace-nowrap shrink-0 cursor-pointer"
            >
              About Me
            </button>
            <button
              type="button"
              onClick={onStartExploring}
              className="hover:underline underline-offset-4 whitespace-nowrap shrink-0 cursor-pointer"
            >
              Explore My Universe
            </button>
            <button
              type="button"
              onClick={onQuickPortfolio}
              className="hover:underline underline-offset-4 whitespace-nowrap shrink-0 cursor-pointer"
            >
              Quick Portfolio
            </button>
          </nav>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onContactMe}
              className="hidden md:inline-flex ink-btn bg-black text-white px-4 py-2 text-xs font-bold whitespace-nowrap shrink-0 hover:bg-white hover:text-black cursor-pointer"
            >
              Contact Me
            </button>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-expanded={mobileMenuOpen}
              aria-controls="landing-mobile-menu"
              aria-label={
                mobileMenuOpen
                  ? "Close navigation menu"
                  : "Open navigation menu"
              }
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
            id="landing-mobile-menu"
            aria-label="Mobile navigation"
            className="md:hidden mt-4 border-t-2 border-black pt-3 flex flex-col gap-2 bg-white"
          >
            <button
              type="button"
              onClick={scrollToAbout}
              className="w-full text-left border-2 border-black bg-white px-4 py-2.5 text-sm font-bold text-black hover:bg-black hover:text-white cursor-pointer"
            >
              About Me
            </button>

            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onStartExploring();
              }}
              className="w-full text-left border-2 border-black bg-black px-4 py-2.5 text-sm font-bold text-white hover:bg-white hover:text-black cursor-pointer"
            >
              Explore My Universe
            </button>

            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onQuickPortfolio();
              }}
              className="w-full text-left border-2 border-black bg-white px-4 py-2.5 text-sm font-bold text-black hover:bg-black hover:text-white cursor-pointer"
            >
              Quick Portfolio
            </button>
            
          </nav>
        )}
      </header>

      {/* Open landing-page hero */}
      <main className="mx-auto w-full max-w-5xl px-6 py-5 sm:py-5 lg:py-5 flex-1 flex items-center">
        <motion.section
          id="home-about-me"
          aria-labelledby="home-about-heading"
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.34, delay: 0.06, ease: [0.16, 1, 0.3, 1] }}
          className="w-full text-center"
        >
          <div className="mx-auto mb-5 w-24 h-24 sm:w-28 sm:h-28">
            <MonochromeImage
              src={resolveSafeAssetUrl(profile.profile_image)}
              alt={`Monochrome portrait of ${profile.name}`}
              fallbackLabel={profile.name}
              className="w-full h-full"
              imgClassName="w-full h-full object-cover"
            />
          </div>

          <p className="mb-3 inline-flex items-center gap-2 text-xs sm:text-sm font-mono-tabular uppercase tracking-[0.18em] text-black/65">
            <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
            {profile.location}
          </p>

          <h1
            id="home-about-heading"
            className="font-display text-2xl sm:text-2xl md:text-5xl lg:text-7xl font-extrabold leading-[0.95] tracking-tight text-black"
          >
            {profile.name}
          </h1>

          <p className="mt-4 text-lg sm:text-xl font-bold text-black/80">
            {profile.professional_title}
          </p>

          <p className="mx-auto mt-6 max-w-3xl text-base sm:text-lg leading-relaxed text-black/75">
            {profile.biography}
          </p>

          <div className="mx-auto mt-6 flex max-w-3xl flex-wrap justify-center gap-2">
            {profile.career_interests.map((interest) => (
              <span
                key={interest}
                className="rounded-full border-2 font-bold border-black px-3 py-1.5 text-xs  tracking-wider  text-black transition-all duration-300 hover:border-black hover:bg-black hover:text-white"
              >
                {interest}
              </span>
            ))}
          </div>

          <section className="mx-auto mt-12 w-full max-w-2xl px-2">
            {/* Experience Cards */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {/* Explore Mode */}
              <button
                onClick={() => {
                  onStartExploring();
                }}
                className="group flex flex-col justify-between rounded-xl border border-black bg-black p-4 text-left text-white transition-all duration-300 hover:-translate-y-1 hover:shadow-xl"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium tracking-[0.18em] text-white/50">
                      EXPLORE MODE
                    </span>
                  </div>

                  <h3 className="text-2xl font-bold tracking-tight">
                    Explore My Universe
                  </h3>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold">Enter Island</span>

                  <span className="text-lg transition-transform duration-300 group-hover:translate-x-2">
                    →
                  </span>
                </div>
              </button>

              {/* Quick Portfolio */}
              <button
                onClick={() => {
                  onQuickPortfolio();
                }}
                className="group flex flex-col justify-between rounded-xl border border-black bg-white p-4 text-left text-black transition-all duration-300 hover:-translate-y-1 hover:border-black hover:shadow-xl"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium tracking-[0.18em] text-black/40">
                      DIRECT MODE
                    </span>
                  </div>

                  <h3 className="text-2xl font-bold tracking-tight">
                    QUICK VIEW
                  </h3>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold">View Portfolio</span>

                  <span className="text-lg transition-transform duration-300 group-hover:translate-x-2">
                    →
                  </span>
                </div>
              </button>
            </div>
          </section>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-4 sm:gap-6">
            <a
              href={profile.cv_file}
              download
              className="ink-btn inline-flex items-center gap-2 bg-black text-white px-5 py-3 text-sm font-bold hover:bg-white hover:text-black"
            >
              <Download className="w-4 h-4" aria-hidden="true" />
              <span>Download CV</span>
            </a>
          </div>
        </motion.section>
      </main>
    </div>
  );
}
