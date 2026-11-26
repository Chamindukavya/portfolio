import type { LocationId } from '@/src/types/game';
import type { PortfolioDataBundle } from '@/src/types/portfolio';

interface AccessibleFallbackSectionProps {
  data: PortfolioDataBundle;
  canvasFailed: boolean;
  onOpenLocation: (locationId: LocationId) => void;
}

export function AccessibleFallbackSection({
  data,
  canvasFailed,
  onOpenLocation,
}: AccessibleFallbackSectionProps) {
  return (
    <section
      aria-label="Portfolio HTML Summary"
      className={
        canvasFailed
          ? 'min-h-screen bg-white text-black px-6 py-24 max-w-5xl mx-auto space-y-8'
          : 'sr-only'
      }
    >
      <header className="space-y-2 border-b-2 border-black pb-4">
        <h1 className="font-display text-3xl font-extrabold">{data.profile.name}</h1>
        <p className="text-base font-bold">{data.profile.professional_title}</p>
        <p>{data.profile.biography}</p>
        {canvasFailed && (
          <p className="text-sm font-mono-tabular">
            Canvas rendering is unavailable in this environment. Use the accessible directory below to explore all portfolio sections.
          </p>
        )}
      </header>

      <nav aria-label="Portfolio sections" className="flex flex-wrap gap-3">
        <button
          type="button"
          onClick={() => onOpenLocation('about')}
          className="ink-btn bg-white px-4 py-2 text-xs font-bold"
        >
          About Me
        </button>
        <button
          type="button"
          onClick={() => onOpenLocation('skills')}
          className="ink-btn bg-white px-4 py-2 text-xs font-bold"
        >
          Technical Skills
        </button>
        <button
          type="button"
          onClick={() => onOpenLocation('projects')}
          className="ink-btn bg-white px-4 py-2 text-xs font-bold"
        >
          Projects
        </button>
        <button
          type="button"
          onClick={() => onOpenLocation('academy')}
          className="ink-btn bg-white px-4 py-2 text-xs font-bold"
        >
          Education &amp; Experience
        </button>
        <button
          type="button"
          onClick={() => onOpenLocation('contact')}
          className="ink-btn bg-white px-4 py-2 text-xs font-bold"
        >
          Contact
        </button>
      </nav>

      <div>
        <h2>Projects</h2>
        <ul>
          {data.projects.map((p) => (
            <li key={p.id}>
              <h3>{p.title}</h3>
              <p>{p.description || p.short_description}</p>
            </li>
          ))}
        </ul>
      </div>

      <div>
        <h2>Skills</h2>
        <ul>
          {data.skills.map((s) => (
            <li key={s.id}>
              {s.name} ({s.category})
            </li>
          ))}
        </ul>
      </div>

      <div>
        <h2>Experience &amp; Education</h2>
        <ul>
          {data.experience.map((e) => (
            <li key={e.id}>
              {e.position} at {e.company} ({e.start_date} – {e.end_date})
            </li>
          ))}
          {data.education.map((ed) => (
            <li key={ed.id}>
              {ed.degree} — {ed.institution} ({ed.start_date} – {ed.end_date})
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
