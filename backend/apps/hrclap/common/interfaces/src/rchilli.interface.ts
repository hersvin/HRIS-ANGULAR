export interface RChilli {
  ResumeParserData: ResumeParserData;
}

export interface ResumeParserData {
  ResumeFileName: string;
  ResumeLanguage: ResumeLanguage;
  ParsingDate: string;
  ResumeCountry: ResumeCountry;
  Name: Name;
  DateOfBirth: string;
  Gender: string;
  FatherName: string;
  MotherName: string;
  MaritalStatus: string;
  Nationality: string;
  LanguageKnown: LanguageKnown[];
  UniqueID: string;
  LicenseNo: string;
  PassportDetail: PassportDetail;
  PanNo: string;
  VisaStatus: string;
  Email: Email[];
  PhoneNumber: PhoneNumber[];
  WebSite: WebSite[];
  Address: Address[];
  Category: string;
  SubCategory: string;
  CurrentSalary: CurrentSalary;
  ExpectedSalary: ExpectedSalary;
  Qualification: string;
  SegregatedQualification: SegregatedQualification[];
  Certification: string;
  SegregatedCertification: any[];
  SkillBlock: string;
  SkillKeywords: string;
  SegregatedSkill: SegregatedSkill[];
  Experience: string;
  SegregatedExperience: SegregatedExperience[];
  CurrentEmployer: string;
  JobProfile: string;
  WorkedPeriod: WorkedPeriod;
  GapPeriod: string;
  AverageStay: string;
  LongestStay: string;
  Summary: string;
  ExecutiveSummary: string;
  ManagementSummary: string;
  Coverletter: string;
  Publication: string;
  SegregatedPublication: any[];
  CurrentLocation: CurrentLocation[];
  PreferredLocation: PreferredLocation[];
  Availability: string;
  Hobbies: string;
  Objectives: string;
  Achievements: string;
  SegregatedAchievement: any[];
  References: string;
  CustomFields: string;
  EmailInfo: EmailInfo;
  Recommendations: Recommendation[];
  DetailResume: string;
  HtmlResume: string;
  CandidateImage: CandidateImage;
  TemplateOutput: TemplateOutput;
  ApiInfo: ApiInfo;
}

export interface ResumeLanguage {
  Language: string;
  LanguageCode: string;
}

export interface ResumeCountry {
  Country: string;
  Evidence: string;
  CountryCode: CountryCode;
}

export interface CountryCode {
  IsoAlpha2: string;
  IsoAlpha3: string;
  UNCode: string;
}

export interface Name {
  FullName: string;
  TitleName: string;
  FirstName: string;
  MiddleName: string;
  LastName: string;
  FormattedName: string;
  ConfidenceScore: number;
}

export interface LanguageKnown {
  Language: string;
  LanguageCode: string;
}

export interface PassportDetail {
  PassportNumber: string;
  DateOfExpiry: string;
  DateOfIssue: string;
  PlaceOfIssue: string;
}

export interface Email {
  EmailAddress: string;
  ConfidenceScore: number;
}

export interface PhoneNumber {
  Number: string;
  ISDCode: string;
  OriginalNumber: string;
  FormattedNumber: string;
  Type: string;
  ConfidenceScore: number;
}

export interface WebSite {
  Type: string;
  Url: string;
}

export interface Address {
  Street: string;
  City: string;
  State: string;
  StateIsoCode: string;
  Country: string;
  CountryCode: CountryCode2;
  ZipCode: string;
  FormattedAddress: string;
  Type: string;
  ConfidenceScore: number;
}

export interface CountryCode2 {
  IsoAlpha2: string;
  IsoAlpha3: string;
  UNCode: string;
}

export interface CurrentSalary {
  Amount: string;
  Symbol: string;
  Currency: string;
  Unit: string;
  Text: string;
}

export interface ExpectedSalary {
  Amount: string;
  Symbol: string;
  Currency: string;
  Unit: string;
  Text: string;
}

export interface SegregatedQualification {
  Institution: Institution;
  SubInstitution?: SubInstitution;
  Degree: Degree;
  FormattedDegreePeriod: string;
  StartDate: string;
  EndDate: string;
  Aggregate: Aggregate;
}

export interface Institution {
  Name: string;
  Type: string;
  ConfidenceScore: number;
  Location: Location;
}

export interface Location {
  City: string;
  State: string;
  StateIsoCode: string;
  Country: string;
  CountryCode: CountryCode3;
}

export interface CountryCode3 {
  IsoAlpha2: string;
  IsoAlpha3: string;
  UNCode: string;
}

export interface SubInstitution {
  Name: string;
  ConfidenceScore: number;
  Type: string;
  Location: Location2;
}

export interface Location2 {
  City: string;
  State: string;
  StateIsoCode: string;
  Country: string;
  CountryCode: CountryCode4;
}

export interface CountryCode4 {
  IsoAlpha2: string;
  IsoAlpha3: string;
  UNCode: string;
}

export interface Degree {
  DegreeName: string;
  NormalizeDegree: string;
  Specialization: string[];
  ConfidenceScore: number;
}

export interface Aggregate {
  Value: string;
  MeasureType: string;
}

export interface SegregatedSkill {
  Type: string;
  Skill: string;
  Ontology: string;
  Alias: string;
  FormattedName: string;
  Evidence: string;
  LastUsed: string;
  ExperienceInMonths: number;
}

export interface SegregatedExperience {
  Employer: Employer;
  JobProfile: JobProfile;
  Location: Location3;
  JobPeriod: string;
  FormattedJobPeriod: string;
  StartDate: string;
  EndDate: string;
  IsCurrentEmployer: string;
  JobDescription: string;
  Projects: Project[];
}

export interface Employer {
  EmployerName: string;
  FormattedName: string;
  ConfidenceScore: number;
}

export interface JobProfile {
  Title: string;
  FormattedName: string;
  Alias: string;
  RelatedSkills: RelatedSkill[];
  ConfidenceScore: number;
}

export interface RelatedSkill {
  Skill: string;
  ProficiencyLevel: string;
}

export interface Location3 {
  City: string;
  State: string;
  StateIsoCode: string;
  Country: string;
  CountryCode: CountryCode5;
}

export interface CountryCode5 {
  IsoAlpha2: string;
  IsoAlpha3: string;
  UNCode: string;
}

export interface Project {
  UsedSkills: string;
  ProjectName: string;
  TeamSize: string;
}

export interface WorkedPeriod {
  TotalExperienceInMonths: string;
  TotalExperienceInYear: string;
  TotalExperienceRange: string;
}

export interface CurrentLocation {
  City: string;
  State: string;
  StateIsoCode: string;
  Country: string;
  CountryCode: CountryCode6;
}

export interface CountryCode6 {
  IsoAlpha2: string;
  IsoAlpha3: string;
  UNCode: string;
}

export interface PreferredLocation {
  City: string;
  State: string;
  StateIsoCode: string;
  Country: string;
  CountryCode: CountryCode7;
}

export interface CountryCode7 {
  IsoAlpha2: string;
  IsoAlpha3: string;
  UNCode: string;
}

export interface EmailInfo {
  EmailTo: string;
  EmailBody: string;
  EmailReplyTo: string;
  EmailSignature: string;
  EmailFrom: string;
  EmailSubject: string;
  EmailCC: string;
}

export interface Recommendation {
  PersonName: string;
  CompanyName: string;
  Relation: string;
  PositionTitle: string;
  Description: string;
}

export interface CandidateImage {
  CandidateImageData: string;
  CandidateImageFormat: string;
}

export interface TemplateOutput {
  TemplateOutputFileName: string;
  TemplateOutputData: string;
}

export interface ApiInfo {
  Metered: string;
  CreditLeft: string;
  AccountExpiryDate: string;
  BuildVersion: string;
}
