import { IGenericTypeValue } from './common.interface';

export interface IRecruitmentCandidateData {
  firstName: string;
  middleName: string;
  lastName: string;
  birthDate: string;
  address: string;
  gender: string;
  contactNumbers: Array<IGenericTypeValue>;
  emailAddresses: Array<string>;
  websites: Array<IGenericTypeValue>;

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

export interface IRecruitmentCandidateDataWorkExperience {
  position: string;
  company: string;
  location: IGenericLocation;
  startDate: string;
  endDate: string;
  description: Array<string>;
  websites: Array<IGenericTypeValue>;
  skills: Array<string>;
}

export interface IRecruitmentCandidateDataEducation {
  institution: string;
  degree: string;
  location: IGenericLocation;
  websites: Array<IGenericTypeValue>;
  startDate: string;
  endDate: string;
}

export interface IGenericTitleDescription {
  title: string;
  description: string;
  startDate: string;
  endDate: string;
}

export interface IGenericLocation {
  address: string;
  city: string;
  country: string;
  zipCode: number;
}

// export interface IRecruitmentCandidateDataWebsite {
//   value: string;
//   type: TSocialMediaType;
// }
// type TSocialMediaType = 'linkedin' | 'facebook' | 'instagram' | 'twitter' | 'reddit' | 'youtube' | 'twitch' | 'tiktok' | 'website';
