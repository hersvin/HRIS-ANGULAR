interface IRecruitmentCandidateData {
  firstName: string;
  middleName: string;
  lastName: string;
  birthDate: string;
  address: string;
  gender: string;
  contactNumbers: Array<string>;
  emailAddresses: Array<string>;
  socialMedia: Array<ISocialMedia>;

  jobPosition: string;
  careerObjective: string;
  workExperience: Array<IRecruitmentCandidateDataWorkExperience>;
  educations: Array<IRecruitmentCandidateDataEducation>;
  skills: string[];

  projects: Array<IGenericTitleDescription>;
  achievements: Array<IGenericTitleDescription>;
  trainingAndCertifications: Array<IGenericTitleDescription>;
  associations: Array<IGenericTitleDescription>;
  softSkills: Array<IGenericTitleDescription>;
  hardSkills: Array<IGenericTitleDescription>;
  languages: string[];
}

interface IRecruitmentCandidateDataWorkExperience {
  jobPosition: string;
  company: string;
  address: string;
  startDate: string;
  endDate: string;
  description: string[];
  url?: string;
  toolsAndTechStack: string[];
}

interface IRecruitmentCandidateDataEducation {
  school: string;
  degree: string;
  address: string;
  url?: string;
  startDate: string;
  endDate: string;
}

interface IGenericTitleDescription {
  title: string;
  description: string;
  startDate: string;
  endDate: string;
}

interface ISocialMedia {
  value: string;
  type: TSocialMediaType;
}
type TSocialMediaType = 'linkedin' | 'facebook' | 'instagram' | 'twitter' | 'reddit' | 'youtube' | 'twitch' | 'tiktok' | 'website';
