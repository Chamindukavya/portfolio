export interface ProfileData {
  name: string;
  professional_title: string;
  introduction: string;
  biography: string;
  location: string;
  profile_image: string;
  cv_file: string;
  career_interests: string[];
  personal_interests: string[];
  is_sample?: boolean;
}

export interface ProjectItem {
  id: string;
  title: string;
  category: string;
  short_description: string;
  description: string;
  technologies: string[];
  thumbnail: string;
  gallery: string[];
  github_url: string;
  demo_url: string;
  featured: boolean;
  status: string;
  display_order: number;
  is_sample?: boolean;
}

export type SkillCategory =
  | 'Programming Languages'
  | 'Frontend Development'
  | 'Backend Development'
  | 'Databases'
  | 'Cloud and DevOps'
  | 'AI and Machine Learning'
  | 'Tools and Technologies';

export interface SkillItem {
  id: string;
  name: string;
  category: SkillCategory | string;
  proficiency: number;
  icon: string;
  display_order: number;
}

export interface ExperienceItem {
  id: string;
  company: string;
  position: string;
  employment_type: string;
  start_date: string;
  end_date: string;
  description: string;
  responsibilities: string[];
  technologies: string[];
  is_sample?: boolean;
}

export interface EducationItem {
  id: string;
  institution: string;
  degree: string;
  field: string;
  start_date: string;
  end_date: string;
  description: string;
  achievements?: string[];
  is_sample?: boolean;
}

export interface SocialItem {
  platform: string;
  label: string;
  url: string;
  display_order: number;
}

export interface PortfolioDataBundle {
  profile: ProfileData;
  projects: ProjectItem[];
  skills: SkillItem[];
  experience: ExperienceItem[];
  education: EducationItem[];
  socials: SocialItem[];
}
