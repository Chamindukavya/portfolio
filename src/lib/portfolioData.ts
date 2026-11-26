import profileJson from '@/data/generated/profile.json';
import projectsJson from '@/data/generated/projects.json';
import skillsJson from '@/data/generated/skills.json';
import experienceJson from '@/data/generated/experience.json';
import educationJson from '@/data/generated/education.json';
import socialsJson from '@/data/generated/socials.json';
import type { PortfolioDataBundle } from '@/src/types/portfolio';

export const portfolioData: PortfolioDataBundle = {
  profile: profileJson,
  projects: projectsJson,
  skills: skillsJson,
  experience: experienceJson,
  education: educationJson,
  socials: socialsJson,
};

export function resolveSafeAssetUrl(pathOrUrl: string | undefined | null): string {
  if (!pathOrUrl) return '';
  const trimmed = pathOrUrl.trim();
  if (!trimmed) return '';
  if (
    trimmed.startsWith('http://') ||
    trimmed.startsWith('https://') ||
    trimmed.startsWith('/')
  ) {
    return trimmed;
  }
  return `/images/${trimmed.replace(/^images\//, '')}`;
}
