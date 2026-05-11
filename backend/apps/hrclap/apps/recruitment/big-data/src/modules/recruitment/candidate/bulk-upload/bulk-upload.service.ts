import { HttpStatus, Injectable } from '@nestjs/common';
import { RecruitmentCandidate, RecruitmentCandidateBulkUpload } from 'apps/hrclap/common/databases';
import { AWSS3Service, RChilliParseResume, RChilliParseResumeBinary, ResponseHandlerService } from 'apps/hrclap/common/services';
import { ActionStatus } from 'apps/hrclap/common/constants';
import { IAuthTokenPayload, IResponseHandlerParams } from 'apps/hrclap/common/interfaces';
import { InjectModel } from 'nestjs-typegoose';
import { ReturnModelType } from '@typegoose/typegoose';
import { isEmpty, lowerCase, startCase } from 'lodash';
// import { fromBufferWithMime } from 'textract';
// import * as pdfParse from 'pdf-parse';
// import { fromBuffer } from 'file-type';
import { v4 as uuidv4 } from 'uuid';
// import { Configuration, OpenAIApi } from 'openai';
// import * as fs from 'fs';
import { CandidateService } from 'apps/hrclap/apps/recruitment/recruitment/src/modules/candidate/candidate/candidate.service';
// const fmt2json = require('format-to-json');

@Injectable()
export class BulkUploadService {
  constructor(
    // @InjectModel(RecruitmentWorkspace) private readonly recruitmentWorkspace: ReturnModelType<typeof RecruitmentWorkspace>,
    // @InjectModel(RecruitmentWorkspaceSpace) private readonly recruitmentWorkspaceSpace: ReturnModelType<typeof RecruitmentWorkspaceSpace>,
    // @InjectModel(RecruitmentWorkspaceSpaceSpaceAssignedAccount)
    // private readonly workspaceSpaceSpaceAssignedAccount: ReturnModelType<typeof RecruitmentWorkspaceSpaceSpaceAssignedAccount>,

    // @InjectModel(SSOOrganization) private readonly organization: ReturnModelType<typeof SSOOrganization>,
    // @InjectModel(SSOAccount) private readonly account: ReturnModelType<typeof SSOAccount>,
    // @InjectModel(SSOAccountContact) private readonly accountContact: ReturnModelType<typeof SSOAccountContact>,
    // @InjectModel(SSOAccountCredential) private readonly accountCredential: ReturnModelType<typeof SSOAccountCredential>,
    // @InjectModel(SSOTokenVerification) private readonly tokenVerification: ReturnModelType<typeof SSOTokenVerification>,
    @InjectModel(RecruitmentCandidateBulkUpload) private readonly candidateBulkUpload: ReturnModelType<typeof RecruitmentCandidateBulkUpload>,
    @InjectModel(RecruitmentCandidate) private readonly candidate: ReturnModelType<typeof RecruitmentCandidate>,

    private readonly awsS3Service: AWSS3Service,
    private readonly candidateService: CandidateService,
  ) {}

  public async addFile(bulkUploadId: string, files: Array<Express.Multer.File>, tokenData: IAuthTokenPayload): Promise<IResponseHandlerParams> {
    try {
      const candidateBulkUpload = await this.candidateBulkUpload.findOne({ _id: bulkUploadId });
      if (isEmpty(candidateBulkUpload)) {
        return ResponseHandlerService({
          success: false,
          httpCode: HttpStatus.NOT_FOUND,
          statusCode: ActionStatus.NOT_FOUND,
          message: 'No result(s) found',
        });
      }

      // const jsonString =
      //   '{\n  "firstName": "John",\n  "middleName": "W.",\n  "lastName": "Smith",\n  "birthDate": "",\n  "address": "2002 Front Range Way Fort Collins, CO 80525",\n  "gender": "",\n  "contactNumbers": [],\n  "emailAddresses": ["jwsmith@colostate.edu"],\n  "socialMedia": [],\n  "jobPosition": "",\n  "careerObjective": "Four years experience in early childhood development with a diverse background in the care of special needs children and adults.",\n  "workExperience": [\n    {\n      "jobPosition": "Counseling Supervisor",\n      "company": "The Wesley Center",\n      "address": "Little Rock, Arkansas",\n      "startDate": "1999",\n      "endDate": "2002",\n      "description": ["Determined work placement for 150 special needs adult clients.", \n                      "Maintained client databases and records.",\n                      "Coordinated client contact with local health care professionals on a monthly basis.",\n                      "Managed 25 volunteer workers.",\n                      "Coordinated service assignments for 20 part-time counselors and 100 client families.",\n                      "Oversaw daily activity and outing planning for 100 clients.",\n                      "Assisted families of special needs clients with researching financial assistance and healthcare.",\n                      "Assisted teachers with managing daily classroom activities.",\n                      "Oversaw daily and special student activities."],\n      "url": "",\n      "toolsAndTechStack": []\n    },\n    {\n      "jobPosition": "Client Specialist",\n      "company": "Rainbow Special Care Center",\n      "address": "Little Rock, Arkansas",\n      "startDate": "1997",\n      "endDate": "1999",\n      "description": [],\n      "url": "",\n      "toolsAndTechStack": []\n    },\n    {\n      "jobPosition": "Teacher’s Assistant",\n      "company": "Cowell Elementary",\n      "address": "Conway, Arkansas",\n      "startDate": "1996",\n      "endDate": "1997",\n      "description": [],\n      "url": "",\n      "toolsAndTechStack": []\n    }\n  ],\n  "educations": [\n    {\n      "school": "University of Arkansas at Little Rock",\n      "degree": "BS in Early Childhood Development",\n      "address": "Little Rock, AR",\n      "url": "",\n      "startDate": "1999",\n      "endDate": ""\n    },\n    {\n      "school": "University of Arkansas at Little Rock",\n      "degree": "BA in Elementary Education",\n      "address": "Little Rock, AR",\n      "url": "",\n      "startDate": "1998",\n      "endDate": ""\n    }\n  ],\n  "skills": [\n     "GPA (4.0 Scale):  Early Childhood Development – 3.8, Elementary Education – 3.5, Overall 3.4.",\n     "Dean\'s List, Chancellor\'s List"\n  ],\n  "projects": [],\n  "achievements": [],\n  "trainingAndCertifications": [],\n  "associations": [],\n  "softSkills": [],\n  "hardSkills": [],\n  "languages": []\n}';

      // console.log(fmt2json(JSON.stringify(jsonString)));

      if (files && files['file'] && files['file'].length > 0) {
        const file = files['file'][0];
        const fileId = uuidv4();
        this.uploadFile(bulkUploadId, fileId, file, tokenData);

        return ResponseHandlerService({
          success: true,
          httpCode: HttpStatus.OK,
          statusCode: ActionStatus.DATA_DELETED,
          message: 'File is on process of uploading.',
          data: {
            fileId: fileId,
          },
        });
      }

      return ResponseHandlerService({
        success: false,
        httpCode: HttpStatus.BAD_REQUEST,
        statusCode: ActionStatus.REQUEST_DENIED,
        message: 'Request cannot process',
      });
    } catch (error) {
      console.log(error);
      return ResponseHandlerService({
        success: false,
        httpCode: HttpStatus.INTERNAL_SERVER_ERROR,
        statusCode: ActionStatus.INTERNAL_SERVER_ERROR,
        message: 'Unable to process your data',
        errorDetails: error,
      });
    }
  }

  // public async processFiles(id: string, file: Express.Multer.File, tokenData: IAuthTokenPayload): Promise<void> {
  //   try {
  //     // if (files && files['file'] && files['file'].length > 0) {
  //       // for (let fileIndex = 0; fileIndex < files['file'].length; fileIndex++) {
  //         // const file = files['file'][fileIndex];
  //         this.uploadFile(id, file, tokenData);
  //       // }
  //     // }
  //   } catch (error) {
  //     console.log(error);
  //   }
  // }

  public async uploadFile(bulkUploadId: string, fileId: string, file: Express.Multer.File, tokenData: IAuthTokenPayload): Promise<void> {
    try {
      const fileExtension = FileExtensions.find((fe) => fe.type === file.mimetype);
      // if file is in the whitelisted extension, then allow to upload
      if (fileExtension) {
        const fileName = `${uuidv4()}${fileExtension.extension}`;
        const pathName = `${tokenData.organizationId}/${tokenData.workspaceId}/${tokenData.workspaceSpaceId}/${process.env.AWS_S3_UPLOADED_CV}`;
        const uploadedFile = await this.awsS3Service.uploadFile(file.buffer, pathName, fileName);
        if (uploadedFile.success) {
          await this.candidateBulkUpload.updateOne(
            {
              _id: bulkUploadId,
            },
            {
              $push: {
                files: {
                  id: fileId,
                  originalFileName: file.originalname,
                  fileName: fileName,
                  uploadStatus: 'success',
                  extractionStatus: 'processing',
                  value: null,
                  uploadCreatedAt: new Date().toISOString(),
                  extractionCreatedAt: null,
                },
              },
            },
          );

          const fileUrl = `${process.env.AWS_S3_PATH}/${pathName}/${fileName}`;
          console.log('url ', fileUrl);
          this.parseResumeViaRChilli(bulkUploadId, fileId, fileUrl, tokenData);
        }
      }
    } catch (error) {
      console.log(error);
    }
  }

  public async parseResumeViaRChilli(bulkUploadId: string, fileId: string, fileUrl: string, tokenData: IAuthTokenPayload): Promise<void> {
    try {
      //  const parsedResume: RChilli = await RChilliParseResumeBinary({
      //    // filedata: file.buffer.toString('base64'),
      //    // filename: file.originalname,
      //    url: fileUrl,
      //  });

      const candidateBulkUpload = await this.candidateBulkUpload.findOne({ _id: bulkUploadId });

      // const parsedResume = {
      //   ResumeParserData: {
      //     ResumeFileName: 'John_deo.docx',
      //     ResumeLanguage: {
      //       Language: 'English',
      //       LanguageCode: 'en',
      //     },
      //     ParsingDate: '19/04/2023 7:56:00',
      //     ResumeCountry: {
      //       Country: 'USA',
      //       Evidence: 'PreferredLocation',
      //       CountryCode: {
      //         IsoAlpha2: 'US',
      //         IsoAlpha3: 'USA',
      //         UNCode: '840',
      //       },
      //     },
      //     Name: {
      //       FullName: 'John Deo',
      //       TitleName: '',
      //       FirstName: 'John',
      //       MiddleName: '',
      //       LastName: 'Deo',
      //       FormattedName: 'John Deo',
      //       ConfidenceScore: 10,
      //     },
      //     DateOfBirth: '13/03/1980',
      //     Gender: 'Female',
      //     FatherName: 'Charlene Deo',
      //     MotherName: 'Amanda Deo',
      //     MaritalStatus: 'Single',
      //     Nationality: 'USA',
      //     LanguageKnown: [
      //       {
      //         Language: 'French',
      //         LanguageCode: 'fr',
      //       },
      //       {
      //         Language: 'Italian',
      //         LanguageCode: 'it',
      //       },
      //       {
      //         Language: 'Spanish',
      //         LanguageCode: 'es',
      //       },
      //     ],
      //     UniqueID: '17946232',
      //     LicenseNo: '',
      //     PassportDetail: {
      //       PassportNumber: '31195884',
      //       DateOfExpiry: '05/06/2021',
      //       DateOfIssue: '18/09/2008',
      //       PlaceOfIssue: 'United states of America',
      //     },
      //     PanNo: 'ADPAR9789T',
      //     VisaStatus: 'J1',
      //     Email: [
      //       {
      //         EmailAddress: 'Johndeo@rchilli.com',
      //         ConfidenceScore: 10,
      //       },
      //       {
      //         EmailAddress: 'John75@xyz.com',
      //         ConfidenceScore: 10,
      //       },
      //     ],
      //     PhoneNumber: [
      //       {
      //         Number: '200-600-3000',
      //         ISDCode: '+1',
      //         OriginalNumber: '200-600-3000',
      //         FormattedNumber: '+1 200-600-3000',
      //         Type: 'Phone',
      //         ConfidenceScore: 10,
      //       },
      //       {
      //         Number: '1234567890',
      //         ISDCode: '+1',
      //         OriginalNumber: '123-456-7890',
      //         FormattedNumber: '+1 123-456-7890',
      //         Type: 'Mobile',
      //         ConfidenceScore: 10,
      //       },
      //       {
      //         Number: '+1-212-9876000',
      //         ISDCode: '+1',
      //         OriginalNumber: '212-987-6000',
      //         FormattedNumber: '+1-212-9876000',
      //         Type: 'Fax',
      //         ConfidenceScore: 10,
      //       },
      //     ],
      //     WebSite: [
      //       {
      //         Type: 'Linkedin',
      //         Url: 'https://www.linkedin.com/Johndeo/',
      //       },
      //       {
      //         Type: 'Facebook',
      //         Url: 'https://www.facebook.com/Johndeo',
      //       },
      //       {
      //         Type: 'Twitter',
      //         Url: 'https://twitter.com/Johndeo',
      //       },
      //       {
      //         Type: 'Facebook',
      //         Url: 'https://www.facebook.com/olek.szadkowski',
      //       },
      //     ],
      //     Address: [
      //       {
      //         Street: '2915 John R St. Apt 306',
      //         City: 'Detroit',
      //         State: 'MI',
      //         StateIsoCode: 'US-MI',
      //         Country: 'USA',
      //         CountryCode: {
      //           IsoAlpha2: 'US',
      //           IsoAlpha3: 'USA',
      //           UNCode: '840',
      //         },
      //         ZipCode: '48201',
      //         FormattedAddress: '2915 John R St. Apt 306, Detroit, MI, 48201, USA',
      //         Type: 'Present',
      //         ConfidenceScore: 10,
      //       },
      //       {
      //         Street: '180 N Jefferson St. Apt 2703',
      //         City: 'Chicago',
      //         State: 'IL',
      //         StateIsoCode: 'US-IL',
      //         Country: 'USA',
      //         CountryCode: {
      //           IsoAlpha2: 'US',
      //           IsoAlpha3: 'USA',
      //           UNCode: '840',
      //         },
      //         ZipCode: '60661',
      //         FormattedAddress: '180 N Jefferson St. Apt 2703, Chicago, IL, 60661, USA',
      //         Type: 'Permanent',
      //         ConfidenceScore: 10,
      //       },
      //     ],
      //     Category: 'Health Care and Social Assistance',
      //     SubCategory: 'Cardiovascular Technologists and Technicians',
      //     CurrentSalary: {
      //       Amount: '276800.0',
      //       Symbol: '$',
      //       Currency: 'USD',
      //       Unit: 'Year',
      //       Text: 'US $ 276800 per year',
      //     },
      //     ExpectedSalary: {
      //       Amount: '300000.0',
      //       Symbol: '$',
      //       Currency: 'USD',
      //       Unit: 'Year',
      //       Text: 'US $ 300000 per year',
      //     },
      //     Qualification:
      //       "2005 - 2009 \t- St. George's University School of Medicine, New Haven, CT, USA \r \t  - St. George's School of Medicine, New Haven, CT, USA \r - Doctor of Medicine degree, 3.5 CGPA \r  \r 1998 - 2002\t- Yale University, New Haven, CT, USA \r \t\t  \t- Bachelor of Science 3.97 CGPA  \r \t  Molecular, Cellular and Developmental Biology \r  \r 1997 - 1998\t  - Secondary Education, Carnegie Vanguard High School, Houston, Texas, USA",
      //     SegregatedQualification: [
      //       {
      //         Institution: {
      //           Name: "St. George's University School of Medicine",
      //           Type: 'University',
      //           ConfidenceScore: 10,
      //           Location: {
      //             City: 'New Haven',
      //             State: 'CT',
      //             StateIsoCode: 'US-CT',
      //             Country: 'USA',
      //             CountryCode: {
      //               IsoAlpha2: 'US',
      //               IsoAlpha3: 'USA',
      //               UNCode: '840',
      //             },
      //           },
      //         },
      //         SubInstitution: {
      //           Name: "St. George's School of Medicine",
      //           ConfidenceScore: 10,
      //           Type: 'School',
      //           Location: {
      //             City: 'New Haven',
      //             State: 'CT',
      //             StateIsoCode: 'US-CT',
      //             Country: 'USA',
      //             CountryCode: {
      //               IsoAlpha2: 'US',
      //               IsoAlpha3: 'USA',
      //               UNCode: '840',
      //             },
      //           },
      //         },
      //         Degree: {
      //           DegreeName: 'Doctor of Medicine',
      //           NormalizeDegree: 'Doctor of Medicine',
      //           Specialization: [],
      //           ConfidenceScore: 10,
      //         },
      //         FormattedDegreePeriod: '2005 to 2009',
      //         StartDate: '01/01/2005',
      //         EndDate: '31/12/2009',
      //         Aggregate: {
      //           Value: '3.5',
      //           MeasureType: 'CGPA',
      //         },
      //       },
      //       {
      //         Institution: {
      //           Name: 'Yale University',
      //           Type: 'University',
      //           ConfidenceScore: 10,
      //           Location: {
      //             City: 'New Haven',
      //             State: 'CT',
      //             StateIsoCode: 'US-CT',
      //             Country: 'USA',
      //             CountryCode: {
      //               IsoAlpha2: 'US',
      //               IsoAlpha3: 'USA',
      //               UNCode: '840',
      //             },
      //           },
      //         },
      //         Degree: {
      //           DegreeName: 'Bachelor of Science',
      //           NormalizeDegree: 'Bachelor of Science',
      //           Specialization: [],
      //           ConfidenceScore: 10,
      //         },
      //         FormattedDegreePeriod: '1998 to 2002',
      //         StartDate: '01/01/1998',
      //         EndDate: '31/12/2002',
      //         Aggregate: {
      //           Value: '3.97',
      //           MeasureType: 'CGPA',
      //         },
      //       },
      //       {
      //         Institution: {
      //           Name: 'Carnegie Vanguard High School',
      //           Type: 'School',
      //           Location: {
      //             City: 'Houston',
      //             State: 'Texas',
      //             StateIsoCode: 'US-TX',
      //             Country: 'USA',
      //             CountryCode: {
      //               IsoAlpha2: 'US',
      //               IsoAlpha3: 'USA',
      //               UNCode: 'USA',
      //             },
      //           },
      //           ConfidenceScore: 10,
      //         },
      //         Degree: {
      //           DegreeName: 'Secondary Education',
      //           NormalizeDegree: '',
      //           Specialization: ['Secondary Education'],
      //           ConfidenceScore: 10,
      //         },
      //         FormattedDegreePeriod: '1997 to 1998',
      //         StartDate: '01/01/1997',
      //         EndDate: '31/12/1998',
      //         Aggregate: {
      //           Value: '',
      //           MeasureType: '',
      //         },
      //       },
      //     ],
      //     Certification:
      //       'Oct 2016\t  - National Board Certification by NCCPA. Expire 2020 \r June 2017\t  -Certified in Gerontology, DE County Community College, Expire 07/2025\r\r\rUSA Medical license',
      //     SegregatedCertification: [],
      //     SkillBlock:
      //       'Good communication skills are essential for interventional cardiologists. As their work is physically intricate, so must be their communication with other medical personnel as they perform complex cardiac procedures. These cardiologists must also explain the procedures to their patients in language they can understand. Pre- and post-catheterization care of patients involves communication skills being used by cardiologists for evaluations and explanations. \r Medicine and Dentistry - Knowledge of the information and techniques needed to diagnose and treat human injuries, diseases, and deformities. This includes symptoms, treatment alternatives, drug properties and interactions, and preventive health-care measures. \r Scheduling patient appointments \r Maintaining medical records, and billing and coding information for insurance \r Preparing patients for examination \r Helping physicians with patient examinations \r Taking and recording vital signs, such as blood pressure \r Drawing blood \r Preparing blood samples for laboratory tests \r Giving patients injections or medications as directed by a physician (in some states)',
      //     SkillKeywords:
      //       'Communication Skills,Good Communication,Communication,Examinations,Clinical Research,Medical Research,Preparing Patients For Examination,Diagnose and Treat Human Injuries,Preventive Health-Care,Care Of Patients,Preparing Blood Samples For Laboratory Tests,Drawing Blood,Maintaining Medical Records,Health Advice,Interpreting Medical Research,Dentistry,Vital Signs,Scheduling Patient Appointments,Giving Patients Injections Or Medications,PowerPoint,Market Research and Analysis',
      //     SegregatedSkill: [
      //       {
      //         Type: 'SoftSkill',
      //         Skill: 'Communication Skills',
      //         Ontology: 'Management of Companies and Enterprises>Managers, All Other>Communication',
      //         Alias:
      //           'ability to communicate, ability to Communication, ability to effectively communicate, ability to interact effectively, able to communicate, Communicaitons, Communicate, communicate effectively, Communicate Effectively With Guests, communicating, communicating effectively, communicating skill, Communicating With Persons Outside, communication abilities, communication skill, communication skills, Communication Skills With Public, communicational, communicational skills, communications, communications skills, communicative skills, excellent communication, Excellent communication skills, good communication, strong communicator',
      //         FormattedName: 'Communication',
      //         Evidence: 'SkillSection',
      //         LastUsed: '',
      //         ExperienceInMonths: 0,
      //       },
      //       {
      //         Type: 'SoftSkill',
      //         Skill: 'Good Communication',
      //         Ontology: 'Management of Companies and Enterprises>Managers, All Other>Communication',
      //         Alias:
      //           'ability to communicate, ability to Communication, ability to effectively communicate, ability to interact effectively, able to communicate, Communicaitons, Communicate, communicate effectively, Communicate Effectively With Guests, communicating, communicating effectively, communicating skill, Communicating With Persons Outside, communication abilities, communication skill, communication skills, Communication Skills With Public, communicational, communicational skills, communications, communications skills, communicative skills, excellent communication, Excellent communication skills, good communication, strong communicator',
      //         FormattedName: 'Communication',
      //         Evidence: 'SkillSection',
      //         LastUsed: '',
      //         ExperienceInMonths: 0,
      //       },
      //       {
      //         Type: 'SoftSkill',
      //         Skill: 'Communication',
      //         Ontology: 'Management of Companies and Enterprises>Managers, All Other>Communication',
      //         Alias:
      //           'ability to communicate, ability to Communication, ability to effectively communicate, ability to interact effectively, able to communicate, Communicaitons, Communicate, communicate effectively, Communicate Effectively With Guests, communicating, communicating effectively, communicating skill, Communicating With Persons Outside, communication abilities, communication skill, communication skills, Communication Skills With Public, communicational, communicational skills, communications, communications skills, communicative skills, excellent communication, Excellent communication skills, good communication, strong communicator',
      //         FormattedName: 'Communication',
      //         Evidence: 'SkillSection',
      //         LastUsed: '',
      //         ExperienceInMonths: 0,
      //       },
      //       {
      //         Type: 'SoftSkill',
      //         Skill: 'Examinations',
      //         Ontology: 'Management of Companies and Enterprises>Managers, All Other>Analysis',
      //         Alias: 'analysing, Examination, Examination Procedures, examinations',
      //         FormattedName: 'Analysis',
      //         Evidence: 'SkillSection',
      //         LastUsed: '',
      //         ExperienceInMonths: 0,
      //       },
      //       {
      //         Type: 'OperationalSkill',
      //         Skill: 'Clinical Research',
      //         Ontology: 'Health Care and Social Assistance>Medical Scientists>Clinical Research',
      //         Alias:
      //           'analyse a clinical trial, analysis of clinical trials, apply medical research techniques, carry out health-related research, carry out medical research, Clinical Assay, Clinical Research Coordination, clinical research operations, Clinical Research Pharmacy, Clinical Testing, clinical tests, Clinical Trial Analysis, clinical trial data analysis, Clinical-Research, Clinical-Testing, Clinical-Trial-Analysis, Conduct Health Related Research, conduct health-related research, conduct medical research, Conduct-Health Related Research, Conduct-Health- Related Research, Critical Care Research, health care research, health research, Health Services Research, health systems research, Healthcare Research, Healthcare Research and Analytics, Medical Research',
      //         FormattedName: 'Clinical Research',
      //         Evidence: 'ExperienceSection',
      //         LastUsed: '31/12/2016',
      //         ExperienceInMonths: 48,
      //       },
      //       {
      //         Type: 'OperationalSkill',
      //         Skill: 'Medical Research',
      //         Ontology: 'Health Care and Social Assistance>Medical Scientists>Clinical Research',
      //         Alias:
      //           'analyse a clinical trial, analysis of clinical trials, apply medical research techniques, carry out health-related research, carry out medical research, Clinical Assay, Clinical Research Coordination, clinical research operations, Clinical Research Pharmacy, Clinical Testing, clinical tests, Clinical Trial Analysis, clinical trial data analysis, Clinical-Research, Clinical-Testing, Clinical-Trial-Analysis, Conduct Health Related Research, conduct health-related research, conduct medical research, Conduct-Health Related Research, Conduct-Health- Related Research, Critical Care Research, health care research, health research, Health Services Research, health systems research, Healthcare Research, Healthcare Research and Analytics, Medical Research',
      //         FormattedName: 'Clinical Research',
      //         Evidence: 'ExperienceSection',
      //         LastUsed: '31/12/2016',
      //         ExperienceInMonths: 48,
      //       },
      //       {
      //         Type: 'OperationalSkill',
      //         Skill: 'Preparing Patients For Examination',
      //         Ontology: 'Health Care and Social Assistance>Health Diagnosing and Treating Practitioners>Physical Examination',
      //         Alias:
      //           'arrange patients for assessments, Assess new patients, assess patients, assessed patients, assesses patient condition, assessing a patients condition, assessing patients, assessment of patient, assessment on patients, assisting with exams and treatment, clinical examination, Clinical Investigations, develop patients for assessments, evaluate patients, evaluating medical services, Evaluating The Effectiveness Of Treatment, Evaluating The-Effectiveness Of Treatment, Evaluating Treatment Effectiveness, Examination Physical, Examining Patients, Examining Patients to Assess Their Condition, Head to Toe Analysis, Head to Toe Assessment, head to toe evaluation, Head to Toe Examination, Head-to-toe assessment, Head-to-toe assessments, Head-to-Toe Examination, head-to-toe nursing assessment, health examination, Medical Evaluation, medical examination, Medical-Evaluation, Monitored and assessed patients, Nursing Head-to-Toe Assessment, Patient Assessment, Patient assessments, Patient Evaluation, Patient Evaluations, patient examination, patient physical examination, patient physical examinations, Patient-Evaluation, Physical Analysis, Physical assessment, physical assessments, physical checks, Physical Conditions Assessment, physical diagnosis, Physical inspection, Physical Test, Physical Testing, physical tests, Physical-Analysis, physical-examination, Physical-Test, Physical-Testing, plan patients for assessments, prepare a patient for an assessment, prepare a patient for assessments, Prepare Patients for Assessments, Prepare-Patients for Assessments, Prepare-Patients-for-Assessments, preparing patients for assessments, Preparing Patients For Examination, provide patients for assessments, Testing Physical, Treatment Evaluation, Treatment Evaluations',
      //         FormattedName: 'Physical Examination',
      //         Evidence: 'SkillSection',
      //         LastUsed: '',
      //         ExperienceInMonths: 0,
      //       },
      //       {
      //         Type: 'OperationalSkill',
      //         Skill: 'Diagnose and Treat Human Injuries',
      //         Ontology: 'Health Care and Social Assistance>Health Diagnosing and Treating Practitioners>Injury Management',
      //         Alias:
      //           'Diagnose and Treat Human Injuries, Diagnose and Treat Human-Injuries, Diagnose-And Treat Human-Injuries, Injury mgmt, Injury-Management, management of injuries, Sports Injury Management',
      //         FormattedName: 'Injury Management',
      //         Evidence: 'SkillSection',
      //         LastUsed: '',
      //         ExperienceInMonths: 0,
      //       },
      //       {
      //         Type: 'OperationalSkill',
      //         Skill: 'Preventive Health-Care',
      //         Ontology: 'Health Care and Social Assistance>Health Diagnosing and Treating Practitioners, All Other>Preventive Healthcare',
      //         Alias:
      //           'disease control, Disease Prevention, disease prevention in medicine, Disease-Prevention, Health Maintenance, Health-Maintenance, Healthcare preventive, Illness Prevention, Maintenance of health, measures for disease prevention, medical disease prevention, Medical Maintenance, Medical Prophylactic Therapy, Medical-Maintenance, preventative medicine, preventive care, Preventive Health Care, preventive health services, Preventive health-care, Preventive health-care measures, Preventive Medicine, Preventive-Healthcare, Prophylactic Therapy, prophylactic treatment, prophylaxis',
      //         FormattedName: 'Preventive Healthcare',
      //         Evidence: 'SkillSection',
      //         LastUsed: '',
      //         ExperienceInMonths: 0,
      //       },
      //       {
      //         Type: 'OperationalSkill',
      //         Skill: 'Care Of Patients',
      //         Ontology: 'Health Care and Social Assistance>Health Diagnosing and Treating Practitioners, All Other>Healthcare',
      //         Alias:
      //           'Basic Care Services, Basic Health Services, Care for patient, Care in Common Health Problems, care of patients, care to patient, Caring for patients, clinic based care, clinic services, clinic-based care, Clinic-Care, Clinical Care, clinical expertise, Clinical Service, Clinical Services, Clinical Skills, Clinical-Care, Clinical-Skills, Health Care, Health Care Business Operations, Health Care Operations, Health Care System, health care systems, health plan operations, Health Services, Health system, Health Systems, Healthcare Operations, Healthcare Operations Management, Healthcare Services, healthcare skills, healthcare system, medical and health care services, Medical Care, medical operations, medical operations management, medical service, Medical Services, medical skills, Medical System, Medical Systems, operations health plan, Patient Care, patient care services, Patient-Care, Provides care for general medical patients, Providing care to patients',
      //         FormattedName: 'Healthcare',
      //         Evidence: 'SkillSection',
      //         LastUsed: '',
      //         ExperienceInMonths: 0,
      //       },
      //       {
      //         Type: 'OperationalSkill',
      //         Skill: 'Preparing Blood Samples For Laboratory Tests',
      //         Ontology: 'Health Care and Social Assistance>Phlebotomists>Blood Testing',
      //         Alias:
      //           'Analyse Blood Samples, analyse blood-samples, Analyse-Blood-Samples, analyze blood-samples, automated blood analysis, blood analysis, Blood Chemistry, Blood Samples, Blood test, blood work, Blood-Samples, Blood-Testing, hcv test, Hcv Testing, Hcv Antibody Test, interpret blood samples, Preparing blood samples for laboratory tests, screen blood samples',
      //         FormattedName: 'Blood Testing',
      //         Evidence: 'SkillSection',
      //         LastUsed: '',
      //         ExperienceInMonths: 0,
      //       },
      //       {
      //         Type: 'OperationalSkill',
      //         Skill: 'Drawing Blood',
      //         Ontology: 'Health Care and Social Assistance>Phlebotomists>Phlebotomy',
      //         Alias:
      //           'blood collection, Blood draw, Blood Drawing, Blood Drawing Procedures, blood draws, Blood-Drawing, Blood-Drawing-Procedures, Clinical Laboratory Phlebotomy, Drawing Blood, Drawing of Blood, Procedures Drawing Blood, therapeutic phlebotomy, venepuncture, Veni Puncture, Veni-Puncture, venipuncture, Withdrawal of Blood Samples',
      //         FormattedName: 'Phlebotomy',
      //         Evidence: 'SkillSection',
      //         LastUsed: '',
      //         ExperienceInMonths: 0,
      //       },
      //       {
      //         Type: 'OperationalSkill',
      //         Skill: 'Maintaining Medical Records',
      //         Ontology: 'Health Care and Social Assistance>Medical Records and Health Information Technicians>Patient Records Management',
      //         Alias:
      //           'Handling Of Medical Records, Health Record Management, Health Record mgmt, Health Records Management, Health Records mgmt, Maintaining Health Record, Maintaining Health Records, Maintaining Health- Records, maintaining medical records, Maintaining patient records, Medical Chart Management, Medical Chart mgmt, Medical Record Management, medical record management system, Medical Record mgmt, medical records control, Medical Records Maintenance, Medical records management, medical records management system, medical-records control, Patient Records Mgmt., Patient-Records Management, Patient-Records-Management',
      //         FormattedName: 'Patient Records Management',
      //         Evidence: 'SkillSection',
      //         LastUsed: '',
      //         ExperienceInMonths: 0,
      //       },
      //       {
      //         Type: 'OperationalSkill',
      //         Skill: 'Health Advice',
      //         Ontology: 'Health Care and Social Assistance>Medical Assistants>Medical Advice',
      //         Alias:
      //           'Advise Medical Staff, advise on medical records, Advise-Medical-Staff, Clinical Advice, Clinical Consulting, Clinical counsel, Clinical counselling, counsel medical employees, counsel medical staff, counseling in health care, counseling in healthcare, counselling in health care, give advice to medical staff, health advice, Medical advising, Medical counsel, Medical counselling, Medical guidance, Medical-Advice, Provide Medical Advice, Providing Medical Advice, Providing Medical Advise, Providing Medicals Advice',
      //         FormattedName: 'Medical Advice',
      //         Evidence: 'ExperienceSection',
      //         LastUsed: '31/12/2017',
      //         ExperienceInMonths: 18,
      //       },
      //       {
      //         Type: 'OperationalSkill',
      //         Skill: 'Interpreting Medical Research',
      //         Ontology: 'Health Care and Social Assistance>Medical Transcriptionists>Medical Translation',
      //         Alias: 'Interpreting Medical Research, Medical Interpretation, Medical Interpreting, Medical-Interpreting, Pharmaceutical translation',
      //         FormattedName: 'Medical Translation',
      //         Evidence: 'ExperienceSection',
      //         LastUsed: '31/12/2016',
      //         ExperienceInMonths: 48,
      //       },
      //       {
      //         Type: 'OperationalSkill',
      //         Skill: 'Dentistry',
      //         Ontology: 'Health Care and Social Assistance>Dentists, General>Dentistry',
      //         Alias:
      //           'Basic dental education, clinical dentistry, Dental and Oral Medicine, Dental Care, Dental Education, Dental Health, Dental Histories, Dental History, Dental Industry, dental medicine, Dental Science, Dental Studies, Dental Technology, Dental Treatment, Dental-Care, Dental-Science, Dental-Treatment, Dentist Science, dentistry science, Family Dentistry, Family-Dentistry, Knowledge On Dentistry, Oral and maxillofacial pathology, oral medicine, Oral Pathology, Oral-Pathology, Science Of Dentistry, stomatology',
      //         FormattedName: 'Dentistry',
      //         Evidence: 'SkillSection',
      //         LastUsed: '',
      //         ExperienceInMonths: 0,
      //       },
      //       {
      //         Type: 'OperationalSkill',
      //         Skill: 'Vital Signs',
      //         Ontology: 'Health Care and Social Assistance>Orderlies>Monitor Patients Vital Signs',
      //         Alias:
      //           "analyse patient's vital signs, analyze patient's vital signs, Check and record vital signs, check basic patient signs, check patient's vital signs, Closely monitor Patient Vitals, identifying critical medical signs, keep track of patient's vital signs, monitor a patient's vital signs, monitor basic patient's signs, Monitor Basic Patients Signs, monitor basic signs of patient, monitor basic signs of patients, monitor patients' vital signs, monitor vital signs, Monitored vital signs, monitoring of vital signs, monitoring vital signs, Obtain vital signs, supervise patient's vital signs, Take and monitor routine vital signs, taking vital signs, taking vitals, Vital Sign Assessment, Vital sign measurement, Vital Signs, Vital Signs Monitoring",
      //         FormattedName: 'Monitor Patients Vital Signs',
      //         Evidence: 'SkillSection',
      //         LastUsed: '',
      //         ExperienceInMonths: 0,
      //       },
      //       {
      //         Type: 'OperationalSkill',
      //         Skill: 'Scheduling Patient Appointments',
      //         Ontology: 'Health Care and Social Assistance>Medical Secretaries>Appointment Scheduling',
      //         Alias:
      //           'accept or cancel appointments, appointment management, appointment scheduled, Appointment-Scheduling, arrange appointments, arranging appointments, client scheduling, clinician scheduling, Handles Appointments, Handles-Appointments, Made patient appointments, make an appointment, Make Appointment, make appointments, make appointments with clients, manage all appointments, Manage Appointment, Managing appointment, Managing appointment requests, managing appointments, managing the day-to-day scheduling of patients, medical appointment scheduling, Medical Scheduling, Medical-Scheduling, Patient Scheduling, Patient Scheduling process, Patient-Scheduling, schedule an appointment, schedule appointments, Schedule doctor appointment, Scheduled appointment, Scheduled appointments, Schedules Appointments, scheduling and management of appointment, scheduling appointments, Scheduling Medical Appointments, Scheduling of key calendar appointments, scheduling of patients, scheduling patient appointments',
      //         FormattedName: 'Appointment Scheduling',
      //         Evidence: 'SkillSection',
      //         LastUsed: '',
      //         ExperienceInMonths: 0,
      //       },
      //       {
      //         Type: 'OperationalSkill',
      //         Skill: 'Giving Patients Injections Or Medications',
      //         Ontology: 'Health Care and Social Assistance>Anesthesiologists>Giving Injections',
      //         Alias: 'Giving patients injections, giving patients injections or medications',
      //         FormattedName: 'Giving Injections',
      //         Evidence: 'SkillSection',
      //         LastUsed: '',
      //         ExperienceInMonths: 0,
      //       },
      //       {
      //         Type: 'OperationalSkill',
      //         Skill: 'PowerPoint',
      //         Ontology: 'Management of Companies and Enterprises>General and Operations Managers>Presentation Software>Microsoft PowerPoint',
      //         Alias:
      //           'Microsoft Office Powerpoint, Microsoft Power Point, Microsoft PowerPoint 10.0, Microsoft PowerPoint 11.0, Microsoft PowerPoint 12.0, Microsoft PowerPoint 14.0, Microsoft PowerPoint 15.0, Microsoft PowerPoint 16.0, Microsoft PowerPoint 2.0, Microsoft Powerpoint 2000, Microsoft Powerpoint 2002, Microsoft Powerpoint 2003, Microsoft Powerpoint 2004 For Mac, Microsoft Powerpoint 2010, Microsoft PowerPoint 3.0, Microsoft PowerPoint 4.0, Microsoft PowerPoint 7.0, Microsoft PowerPoint 8.0, Microsoft PowerPoint 9.0, Microsoft Powerpoint 97, Microsoft Powerpoint 97 For Windows, Microsoft PowerPoint presentation software, Microsoft PowerPoint Soft., Microsoft PowerPoint Software, Microsoft PowerPoint XP, Microsoft PPT, Microsoft-PowerPoint, MS Power Point, Ms Powerpoint, ms PowerPoint 10.0, ms PowerPoint 11.0, ms PowerPoint 12.0, ms PowerPoint 14.0, ms PowerPoint 15.0, ms PowerPoint 16.0, ms PowerPoint 2.0, Ms Powerpoint 2000, Ms Powerpoint 2002, Ms Powerpoint 2003, Ms Powerpoint 2004, ms PowerPoint 3.0, ms PowerPoint 4.0, ms PowerPoint 7.0, ms PowerPoint 8.0, ms PowerPoint 9.0, Ms Powerpoint soft, Ms Powerpoint software, MS-PowerPoint, MSPowerPoint, Power Point, Power Point 2016, Power Point XP, Power-Point, Powerpoint, PowerPoint 10.0, PowerPoint 11.0, PowerPoint 12.0, PowerPoint 14.0, PowerPoint 15.0, PowerPoint 16.0, PowerPoint 2.0, Powerpoint 2000, Powerpoint 2002, Powerpoint 2003, Powerpoint 2004 For Mac, PowerPoint 2010, PowerPoint 2011, PowerPoint 3.0, PowerPoint 4.0, PowerPoint 7.0, PowerPoint 8.0, PowerPoint 9.0, PowerPoint 95, PowerPoint 97, PowerPoint development, PowerPoint Internet Software, powerpoint skills, PowerPoint XP, PPT',
      //         FormattedName: 'Microsoft PowerPoint',
      //         Evidence: 'ExperienceSection',
      //         LastUsed: '31/12/2003',
      //         ExperienceInMonths: 48,
      //       },
      //       {
      //         Type: 'OperationalSkill',
      //         Skill: 'Market Research and Analysis',
      //         Ontology: 'Finance and Insurance>Market Research Analysts and Marketing Specialists>Market Research',
      //         Alias:
      //           'Brand research, Branding Research, Branding-Research, Design Market Research, Designing Marketing Surveys, financial market research, Implement Market Research, Interpreting Marketing Research, Market Data Research, Market Exploration, market information research, Market Investigation, Market Research and Analysis, Market Research Data, market research management, Market Research Operations, Market Scanning, Market Studies, Market Study, Market Survey, Market Surveys, Market-Exploration, Market-Investigation, Market-Research, Marketing Data Research, Marketing information research, Marketing Internet Research, Marketing Investigation, Marketing Investigations, Marketing Original Research, Marketing Research, marketing research analysis, marketing research development, Marketing Researching, Marketing Scanning, marketing survey, marketing surveys, Marketing-Research, Marketing-Researching, Media Market Research, Online Market Research, Perform Market Research, Performing Market Research, Product Research, product study, Product-Research, Research Branding, Research Market, researching market, researching market trends, researching the market, researching the markets, Retail Market Research, Sales Market Research, Scanning Marketing, setting up market surveys, Social Media Market Research, Social-Media Market Research, Social-Media-Market Research, Social-Media-Market-Research, Undertake Market Research',
      //         FormattedName: 'Market Research',
      //         Evidence: 'ExperienceSection',
      //         LastUsed: '31/12/2003',
      //         ExperienceInMonths: 48,
      //       },
      //     ],
      //     Experience:
      //       '7/2016 - 12/2017 - Henry Ford Hospital, Detroit, MI, USA - Cardiologist \r Examine patients and assess their condition. \r Give health advice to patients. \r  \r 2013 - 2016\t - Allegiance Health, Detroit, MI \r Hospitalist, Clinical Decision Unit Physician \r Methodology, Clinical Research, Medical Research, Interpreting Medical Research \r  \r 2003 - 2005 \t - Kaplan Inc. Hanover, NJ \r Tutor, classroom teacher for MCAT and SAT preparatory courses \r  \r 2003 - 2005\t - Estelle Finkel Associates, Livingston, NJ \r Tutor, High School students for Advanced Placement science / math exams \r  \r 2000-2003\t - Market Measures, Intern. Livingston, NJ \r Created PowerPoint presentations for this market research and analysis firm \r  \r 1999 - 2000\t - Yale University, Tutor. New Haven, CT \r Tutor for students in Italian language courses',
      //     SegregatedExperience: [
      //       {
      //         Employer: {
      //           EmployerName: 'Henry Ford Hospital',
      //           FormattedName: '',
      //           ConfidenceScore: 10,
      //         },
      //         JobProfile: {
      //           Title: 'Cardiologist',
      //           FormattedName: 'Cardiologist',
      //           Alias:
      //             'Cardiologist Doctor, Cardiology Specialist, Cardiovascular Disease Specialist, Cardiovascular Specialist, DM Cardiologist, Interventional Cardiologist, Interventional Cardiology Physician, Interventional Cardiology Service Staff Physician, Manager, Noninvasive Cardiology, Manager, Noninvasive Cardiology Services, Non Invasive Cardiologist, Non-Invasive Cardiologist',
      //           RelatedSkills: [
      //             {
      //               Skill: 'Sphygmomanometer',
      //               ProficiencyLevel: 'Proficient',
      //             },
      //             {
      //               Skill: 'Therapy',
      //               ProficiencyLevel: 'Moderate',
      //             },
      //             {
      //               Skill: 'Diagnose Heart Conditions',
      //               ProficiencyLevel: 'Native',
      //             },
      //             {
      //               Skill: 'Cardiopulmonary Bypass',
      //               ProficiencyLevel: 'Proficient',
      //             },
      //             {
      //               Skill: 'Cardiac Imaging',
      //               ProficiencyLevel: 'Native',
      //             },
      //             {
      //               Skill: 'Carotid Angioplasty',
      //               ProficiencyLevel: 'Native',
      //             },
      //             {
      //               Skill: 'Cardiology',
      //               ProficiencyLevel: 'Proficient',
      //             },
      //             {
      //               Skill: 'Transthoracic Echocardiogram',
      //               ProficiencyLevel: 'Native',
      //             },
      //             {
      //               Skill: 'Angioplasty',
      //               ProficiencyLevel: 'Native',
      //             },
      //             {
      //               Skill: 'Nuclear Heart Scan',
      //               ProficiencyLevel: 'Native',
      //             },
      //             {
      //               Skill: 'Echocardiography',
      //               ProficiencyLevel: 'Native',
      //             },
      //             {
      //               Skill: 'Doppler Ultrasound',
      //               ProficiencyLevel: 'Proficient',
      //             },
      //             {
      //               Skill: 'Pulmonary Rehabilitation',
      //               ProficiencyLevel: 'Proficient',
      //             },
      //             {
      //               Skill: 'Mitral Valve Repair',
      //               ProficiencyLevel: 'Native',
      //             },
      //             {
      //               Skill: 'Transcutaneous Pacing',
      //               ProficiencyLevel: 'Native',
      //             },
      //             {
      //               Skill: 'Inotropic Therapy',
      //               ProficiencyLevel: 'Native',
      //             },
      //             {
      //               Skill: 'Phonocardiogram',
      //               ProficiencyLevel: 'Native',
      //             },
      //             {
      //               Skill: 'Thoracic Endovascular Aortic Repair',
      //               ProficiencyLevel: 'Native',
      //             },
      //             {
      //               Skill: 'Pharmacologic Stress Testing',
      //               ProficiencyLevel: 'Native',
      //             },
      //             {
      //               Skill: 'Harvard Step Test',
      //               ProficiencyLevel: 'Native',
      //             },
      //             {
      //               Skill: 'Cardiac Rhythm Interpretation',
      //               ProficiencyLevel: 'Native',
      //             },
      //             {
      //               Skill: 'Pericardiocentesis',
      //               ProficiencyLevel: 'Native',
      //             },
      //             {
      //               Skill: 'Percutaneous Procedure',
      //               ProficiencyLevel: 'Native',
      //             },
      //           ],
      //           ConfidenceScore: 10,
      //         },
      //         Location: {
      //           City: 'Detroit',
      //           State: 'MI',
      //           StateIsoCode: 'US-MI',
      //           Country: 'USA',
      //           CountryCode: {
      //             IsoAlpha2: 'US',
      //             IsoAlpha3: 'USA',
      //             UNCode: '840',
      //           },
      //         },
      //         JobPeriod: '7/2016 - 12/2017',
      //         FormattedJobPeriod: '07/2016 to 12/2017',
      //         StartDate: '01/07/2016',
      //         EndDate: '31/12/2017',
      //         IsCurrentEmployer: 'false',
      //         JobDescription: 'Examine patients and assess their condition. \n Give health advice to patients.',
      //         Projects: [
      //           {
      //             UsedSkills: '',
      //             ProjectName: '',
      //             TeamSize: '',
      //           },
      //         ],
      //       },
      //       {
      //         Employer: {
      //           EmployerName: 'Allegiance Health',
      //           FormattedName: '',
      //           ConfidenceScore: 10,
      //         },
      //         JobProfile: {
      //           Title: 'Hospitalist, Clinical Decision Unit Physician',
      //           FormattedName: 'Physician',
      //           Alias:
      //             'Access Clinician, Adult Hospitalist, Clinical Physician, Clinical Provider, Clinician, Department Clinician, Doctor, Doctor Hospital, Duty Doctor, Examining Doctor, Foreign Physician, General Doctor, General Physician, Health Clinician, health physician, Healthcare Physician, Hospital Doctor, Hospital Physician, Hospitalist, Md Doctor, Medical Doctor, Medical Doctor , Medical practitioner, Medical Staff Physician, Medical Treatment Provider, Physician Practice, practitioner, Primary Care Md, Primary Care Physician, Primary Care Practitioner, Primary Care Provider, Primary Clinician, Primary- Care Physician, Private Doctor, Process Physician, Public Health Doctor, Public Health Physician, Specialized Doctor',
      //           RelatedSkills: [
      //             {
      //               Skill: 'Health Advocacy',
      //               ProficiencyLevel: 'Proficient',
      //             },
      //             {
      //               Skill: 'Physical Medicine and Rehabilitation',
      //               ProficiencyLevel: 'Proficient',
      //             },
      //             {
      //               Skill: 'Abdominal Pain Evaluation',
      //               ProficiencyLevel: 'Native',
      //             },
      //             {
      //               Skill: 'Pelvic Laparoscopy',
      //               ProficiencyLevel: 'Proficient',
      //             },
      //             {
      //               Skill: 'Clinical Significance',
      //               ProficiencyLevel: 'Native',
      //             },
      //             {
      //               Skill: 'Therapeutic Procedure',
      //               ProficiencyLevel: 'Native',
      //             },
      //             {
      //               Skill: 'Health Monitoring',
      //               ProficiencyLevel: 'Moderate',
      //             },
      //             {
      //               Skill: 'Nasotracheal Suctioning',
      //               ProficiencyLevel: 'Native',
      //             },
      //           ],
      //           ConfidenceScore: 8,
      //         },
      //         Location: {
      //           City: 'Detroit',
      //           State: 'MI',
      //           StateIsoCode: 'US-MI',
      //           Country: 'USA',
      //           CountryCode: {
      //             IsoAlpha2: 'US',
      //             IsoAlpha3: 'USA',
      //             UNCode: '840',
      //           },
      //         },
      //         JobPeriod: '2013 - 2016',
      //         FormattedJobPeriod: '2013 to 2016',
      //         StartDate: '01/01/2013',
      //         EndDate: '31/12/2016',
      //         IsCurrentEmployer: 'false',
      //         JobDescription: 'Methodology, Clinical Research, Medical Research, Interpreting Medical Research',
      //         Projects: [
      //           {
      //             UsedSkills: '',
      //             ProjectName: '',
      //             TeamSize: '',
      //           },
      //         ],
      //       },
      //       {
      //         Employer: {
      //           EmployerName: 'Kaplan Inc',
      //           FormattedName: '',
      //           ConfidenceScore: 10,
      //         },
      //         JobProfile: {
      //           Title: 'Tutor',
      //           FormattedName: 'Tutor',
      //           Alias:
      //             'Class Tutor, Classroom Tutor, Commercial Tutor, Course Tutor, Education Tutor, Educational Tutor, General Tutor, Home Teacher, Home Tutor, Homework Tutor, Literature Tutor, Pedagogical Tutor, Private Tutor, School Program Tutor, school tutor, Student Tutor, Subject Tutor, Test Preparation Tutor, Tuition Teacher, Tutoring Expert, Youth Tutor',
      //           RelatedSkills: [
      //             {
      //               Skill: 'Student Engagement',
      //               ProficiencyLevel: 'Proficient',
      //             },
      //             {
      //               Skill: 'Private Tutoring',
      //               ProficiencyLevel: 'Native',
      //             },
      //             {
      //               Skill: 'Tutor Students',
      //               ProficiencyLevel: 'Proficient',
      //             },
      //             {
      //               Skill: 'Active listening',
      //               ProficiencyLevel: 'Proficient',
      //             },
      //             {
      //               Skill: 'Empathy',
      //               ProficiencyLevel: 'Proficient',
      //             },
      //             {
      //               Skill: 'Positive Thinking',
      //               ProficiencyLevel: 'Proficient',
      //             },
      //             {
      //               Skill: 'Teacher Student Interaction',
      //               ProficiencyLevel: 'Native',
      //             },
      //           ],
      //           ConfidenceScore: 10,
      //         },
      //         Location: {
      //           City: 'Hanover',
      //           State: 'NJ',
      //           StateIsoCode: 'US-NJ',
      //           Country: 'USA',
      //           CountryCode: {
      //             IsoAlpha2: 'US',
      //             IsoAlpha3: 'USA',
      //             UNCode: '840',
      //           },
      //         },
      //         JobPeriod: '2003 - 2005',
      //         FormattedJobPeriod: '2003 to 2005',
      //         StartDate: '01/01/2003',
      //         EndDate: '31/12/2005',
      //         IsCurrentEmployer: 'false',
      //         JobDescription: '',
      //         Projects: [
      //           {
      //             UsedSkills: '',
      //             ProjectName: '',
      //             TeamSize: '',
      //           },
      //         ],
      //       },
      //       {
      //         Employer: {
      //           EmployerName: 'Estelle Finkel Associates',
      //           FormattedName: '',
      //           ConfidenceScore: 10,
      //         },
      //         JobProfile: {
      //           Title: 'Tutor, High School students',
      //           FormattedName: 'Tutor',
      //           Alias:
      //             'Class Tutor, Classroom Tutor, Commercial Tutor, Course Tutor, Education Tutor, Educational Tutor, General Tutor, Home Teacher, Home Tutor, Homework Tutor, Literature Tutor, Pedagogical Tutor, Private Tutor, School Program Tutor, school tutor, Student Tutor, Subject Tutor, Test Preparation Tutor, Tuition Teacher, Tutoring Expert, Youth Tutor',
      //           RelatedSkills: [
      //             {
      //               Skill: 'Student Engagement',
      //               ProficiencyLevel: 'Proficient',
      //             },
      //             {
      //               Skill: 'Private Tutoring',
      //               ProficiencyLevel: 'Native',
      //             },
      //             {
      //               Skill: 'Tutor Students',
      //               ProficiencyLevel: 'Proficient',
      //             },
      //             {
      //               Skill: 'Active listening',
      //               ProficiencyLevel: 'Proficient',
      //             },
      //             {
      //               Skill: 'Empathy',
      //               ProficiencyLevel: 'Proficient',
      //             },
      //             {
      //               Skill: 'Positive Thinking',
      //               ProficiencyLevel: 'Proficient',
      //             },
      //             {
      //               Skill: 'Teacher Student Interaction',
      //               ProficiencyLevel: 'Native',
      //             },
      //           ],
      //           ConfidenceScore: 10,
      //         },
      //         Location: {
      //           City: 'Livingston',
      //           State: 'NJ',
      //           StateIsoCode: 'US-NJ',
      //           Country: 'USA',
      //           CountryCode: {
      //             IsoAlpha2: 'US',
      //             IsoAlpha3: 'USA',
      //             UNCode: '840',
      //           },
      //         },
      //         JobPeriod: '2003 - 2005',
      //         FormattedJobPeriod: '2003 to 2005',
      //         StartDate: '01/01/2003',
      //         EndDate: '31/12/2005',
      //         IsCurrentEmployer: 'false',
      //         JobDescription: '',
      //         Projects: [
      //           {
      //             UsedSkills: '',
      //             ProjectName: '',
      //             TeamSize: '',
      //           },
      //         ],
      //       },
      //       {
      //         Employer: {
      //           EmployerName: 'Market Measures',
      //           FormattedName: '',
      //           ConfidenceScore: 10,
      //         },
      //         JobProfile: {
      //           Title: 'Intern',
      //           FormattedName: 'Intern',
      //           Alias:
      //             'Assistant Intern, Attendant Intern, College Intern, Department Intern, Experience Intern, general intern, Interim Trainee, Intern - Assistant, Intern - Candidate, Intern - Corporate, Intern - Department, Intern - Employee, Intern / Trainee, Intern Assistant, Internship Fellow, Internship Trainee, Internships Student Intern, Professional Trainee, Sector Intern, Student Intern, Summer Intern, Summer-intern, Trainee',
      //           RelatedSkills: [
      //             {
      //               Skill: 'Research',
      //               ProficiencyLevel: 'Proficient',
      //             },
      //             {
      //               Skill: 'Data Capture',
      //               ProficiencyLevel: 'Proficient',
      //             },
      //           ],
      //           ConfidenceScore: 10,
      //         },
      //         Location: {
      //           City: 'Livingston',
      //           State: 'NJ',
      //           StateIsoCode: 'US-NJ',
      //           Country: 'USA',
      //           CountryCode: {
      //             IsoAlpha2: 'US',
      //             IsoAlpha3: 'USA',
      //             UNCode: '840',
      //           },
      //         },
      //         JobPeriod: '2000-2003',
      //         FormattedJobPeriod: '2000 to 2003',
      //         StartDate: '01/01/2000',
      //         EndDate: '31/12/2003',
      //         IsCurrentEmployer: 'false',
      //         JobDescription: 'Created PowerPoint presentations for this market research and analysis firm',
      //         Projects: [
      //           {
      //             UsedSkills: '',
      //             ProjectName: '',
      //             TeamSize: '',
      //           },
      //         ],
      //       },
      //       {
      //         Employer: {
      //           EmployerName: 'Yale University',
      //           FormattedName: '',
      //           ConfidenceScore: 10,
      //         },
      //         JobProfile: {
      //           Title: 'Tutor',
      //           FormattedName: 'Tutor',
      //           Alias:
      //             'Class Tutor, Classroom Tutor, Commercial Tutor, Course Tutor, Education Tutor, Educational Tutor, General Tutor, Home Teacher, Home Tutor, Homework Tutor, Literature Tutor, Pedagogical Tutor, Private Tutor, School Program Tutor, school tutor, Student Tutor, Subject Tutor, Test Preparation Tutor, Tuition Teacher, Tutoring Expert, Youth Tutor',
      //           RelatedSkills: [
      //             {
      //               Skill: 'Student Engagement',
      //               ProficiencyLevel: 'Proficient',
      //             },
      //             {
      //               Skill: 'Private Tutoring',
      //               ProficiencyLevel: 'Native',
      //             },
      //             {
      //               Skill: 'Tutor Students',
      //               ProficiencyLevel: 'Proficient',
      //             },
      //             {
      //               Skill: 'Active listening',
      //               ProficiencyLevel: 'Proficient',
      //             },
      //             {
      //               Skill: 'Empathy',
      //               ProficiencyLevel: 'Proficient',
      //             },
      //             {
      //               Skill: 'Positive Thinking',
      //               ProficiencyLevel: 'Proficient',
      //             },
      //             {
      //               Skill: 'Teacher Student Interaction',
      //               ProficiencyLevel: 'Native',
      //             },
      //           ],
      //           ConfidenceScore: 10,
      //         },
      //         Location: {
      //           City: 'New Haven',
      //           State: 'CT',
      //           StateIsoCode: 'US-CT',
      //           Country: 'USA',
      //           CountryCode: {
      //             IsoAlpha2: 'US',
      //             IsoAlpha3: 'USA',
      //             UNCode: '840',
      //           },
      //         },
      //         JobPeriod: '1999 - 2000',
      //         FormattedJobPeriod: '1999 to 2000',
      //         StartDate: '01/01/1999',
      //         EndDate: '31/12/2000',
      //         IsCurrentEmployer: 'false',
      //         JobDescription: 'Tutor for students in Italian language courses',
      //         Projects: [
      //           {
      //             UsedSkills: '',
      //             ProjectName: '',
      //             TeamSize: '',
      //           },
      //         ],
      //       },
      //     ],
      //     CurrentEmployer: 'Henry Ford Hospital',
      //     JobProfile: 'Cardiologist',
      //     WorkedPeriod: {
      //       TotalExperienceInMonths: '144',
      //       TotalExperienceInYear: '12.0',
      //       TotalExperienceRange: 'GREATER THAN 10 YEAR',
      //     },
      //     GapPeriod: '1/2006 To 12/2012',
      //     AverageStay: '28',
      //     LongestStay: '48',
      //     Summary: '',
      //     ExecutiveSummary:
      //       "John has an experience in the domain of 'Health Care and Social Assistance', particularly in the sub-domain of 'Cardiovascular Technologists and Technicians. The candidate has been working as a Cardiologist at Henry Ford Hospital for the last 1.6 years. ",
      //     ManagementSummary: "John doesn't have any management level experience in the resume.",
      //     Coverletter: '',
      //     Publication:
      //       "Peer Reviewed Journal Articles :  \r Tiberio M Frisoli, Michele Voeltz. Structural Heart Disease Monograph in Clinical Updates in Women's HealthCare. American College of Obstetricians and Gynecologists.  \r  \r Greenbaum AB, Frisoli TM. Editorial : Surgical vs Transcatheter Paravalvular Leak Repair. JACC : Interventions; Accepted, in press",
      //     SegregatedPublication: [],
      //     CurrentLocation: [
      //       {
      //         City: 'Detroit',
      //         State: 'MI',
      //         StateIsoCode: 'US-MI',
      //         Country: 'USA',
      //         CountryCode: {
      //           IsoAlpha2: 'US',
      //           IsoAlpha3: 'USA',
      //           UNCode: '840',
      //         },
      //       },
      //     ],
      //     PreferredLocation: [
      //       {
      //         City: 'Chicago',
      //         State: 'IL',
      //         StateIsoCode: 'US-IL',
      //         Country: 'USA',
      //         CountryCode: {
      //           IsoAlpha2: 'US',
      //           IsoAlpha3: 'USA',
      //           UNCode: '840',
      //         },
      //       },
      //     ],
      //     Availability: '1 Month',
      //     Hobbies: 'Travel, Soccer / Tennis / Basketball, Opera, Cooking, Winemaking',
      //     Objectives:
      //       'Motivated Board-Certified Hospitalist seeking gainful employment \r within an outpatient adult medical practice. Experienced in working in diverse \r healthcare settings. Able to work on own initiative and as part of a team. Dedicated to \r maintaining quality medical practice standards.',
      //     Achievements:
      //       'Associated with Medical- Resident of the Year Award - NYU Department of Medicine 2013 \r Volunteer Service Award - NYU Department of Medicine 2012 \r Intern of the Year Award - NYU Department of Medicine 2011',
      //     SegregatedAchievement: [],
      //     References:
      //       'Dean Dobbert, MD \r Supervising physician, Express Care; Dover, DE \r dedobbert@christianacare.org \r 302-236-7313  \r Benjamin Levy, DO \r Supervising physician, Dover AFB; Dover, DE \r ben.s.levy@gmail.com \r 612-508-9554  \r Tom Barnett, MD \r Supervising physician, Surgical Associates; Dover, DE \r 302-674-0600',
      //     CustomFields: 'Parsing Time : 1094ms',
      //     EmailInfo: {
      //       EmailTo: ' ',
      //       EmailBody: ' ',
      //       EmailReplyTo: ' ',
      //       EmailSignature: ' ',
      //       EmailFrom: ' ',
      //       EmailSubject: ' ',
      //       EmailCC: ' ',
      //     },
      //     Recommendations: [
      //       {
      //         PersonName: '',
      //         CompanyName: '',
      //         Relation: '',
      //         PositionTitle: '',
      //         Description: '',
      //       },
      //     ],
      //     DetailResume:
      //       "John Deo\n\nAddress\t\t\n2915 John R St. Apt 306\t\t\t  \t\t\t\nDetroit, MI USA 48201\n\nPermanent Address\n180 N Jefferson St. Apt 2703\nChicago, IL USA 60661\t\n\t\t\nContact Information\t\t\nMobile : 1234567890\t  \t\t\nPhone : 200-600-3000\nFax : +1-212-9876000\t\t\nEmail : Johndeo@rchilli.com\n  John75@xyz.com\n\nLinkedIn ID\nUrl : https://www.linkedin.com/Johndeo/\nFacebook ID\nUrl : https://www.facebook.com/Johndeo \nTwitter ID\nUrl : https://twitter.com/Johndeo \nhttps://www.facebook.com/olek.szadkowski\n\t\t\n\t\t\n\nObjective\nMotivated Board-Certified Hospitalist seeking gainful employment\nwithin an outpatient adult medical practice. Experienced in working in diverse\nhealthcare settings. Able to work on own initiative and as part of a team. Dedicated to\nmaintaining quality medical practice standards.\n\nSkills\nGood communication skills are essential for interventional cardiologists. As their work is physically intricate, so must be their communication with other medical personnel as they perform complex cardiac procedures. These cardiologists must also explain the procedures to their patients in language they can understand. Pre- and post-catheterization care of patients involves communication skills being used by cardiologists for evaluations and explanations.\nMedicine and Dentistry - Knowledge of the information and techniques needed to diagnose and treat human injuries, diseases, and deformities. This includes symptoms, treatment alternatives, drug properties and interactions, and preventive health-care measures.\nScheduling patient appointments\nMaintaining medical records, and billing and coding information for insurance\nPreparing patients for examination\nHelping physicians with patient examinations\nTaking and recording vital signs, such as blood pressure\nDrawing blood\nPreparing blood samples for laboratory tests\nGiving patients injections or medications as directed by a physician (in some states) \n\nEducation and Training\n2005 - 2009 \t- St. George's University School of Medicine, New Haven, CT, USA\n\t  - St. George's School of Medicine, New Haven, CT, USA\n- Doctor of Medicine degree, 3.5 CGPA\n\n1998 - 2002\t- Yale University, New Haven, CT, USA\n\t\t  \t- Bachelor of Science 3.97 CGPA \n\t  Molecular, Cellular and Developmental Biology\n\n1997 - 1998\t  - Secondary Education, Carnegie Vanguard High School, Houston, Texas, USA\n\t  \n\nHonors and Awards\nAssociated with Medical- Resident of the Year Award - NYU Department of Medicine 2013\nVolunteer Service Award - NYU Department of Medicine 2012\nIntern of the Year Award - NYU Department of Medicine 2011\n\nCertification\nOct 2016\t  - National Board Certification by NCCPA. Expire 2020\nJune 2017\t  -Certified in Gerontology, DE County Community College, Expire 07/2025\n\nPublications\nPeer Reviewed Journal Articles : \nTiberio M Frisoli, Michele Voeltz. Structural Heart Disease Monograph in Clinical Updates in Women's HealthCare. American College of Obstetricians and Gynecologists. \n\nGreenbaum AB, Frisoli TM. Editorial : Surgical vs Transcatheter Paravalvular Leak Repair. JACC : Interventions; Accepted, in press\n\nWork Experience\n7/2016 - 12/2017 - Henry Ford Hospital, Detroit, MI, USA - Cardiologist\nExamine patients and assess their condition.\nGive health advice to patients.\n\n2013 - 2016\t - Allegiance Health, Detroit, MI\nHospitalist, Clinical Decision Unit Physician\nMethodology, Clinical Research, Medical Research, Interpreting Medical Research\n\n2003 - 2005 \t - Kaplan Inc. Hanover, NJ\nTutor, classroom teacher for MCAT and SAT preparatory courses\n\n2003 - 2005\t - Estelle Finkel Associates, Livingston, NJ\nTutor, High School students for Advanced Placement science/math exams\n\n2000-2003\t - Market Measures, Intern. Livingston, NJ\nCreated PowerPoint presentations for this market research and analysis firm\n\n1999 - 2000\t - Yale University, Tutor. New Haven, CT\nTutor for students in Italian language courses\n\nLanguages\nLanguages : Italian (fluent) \nSpanish (proficient) \nFrench (proficient) \n\nHobbies\nTravel, Soccer/Tennis/Basketball, Opera, Cooking, Winemaking\n\nPersonal Data\nFull Name : John Deo\nDate of Birth : March 13 , 1980\nMarital Status : Single\nGender : Female\nNationality : USA\nFather Name : Charlene Deo\nMother Name : Amanda Deo\nVisa : J1\nLicenses : USA Medical license\nPassport Details\nPassport Number : 31195884\nDate of Issue : 18 Sept. 2008\nExpiry Date : 5 June 2021\nPlace of Issue : United states of America\nPan No : ADPAR9789T\nSocial Security No : 17946232\nCurrent Location : Detroit, MI, USA\nPreferred Location : Chicago, IL, USA\nAvailability : 1 Month\nCurrent Salary : US $ 276800 per year\nExpected Salary : US $ 300000 per year\n\nReferences\nDean Dobbert, MD\nSupervising physician, Express Care; Dover, DE\ndedobbert@christianacare.org\n302-236-7313 \nBenjamin Levy, DO\nSupervising physician, Dover AFB; Dover, DE\nben.s.levy@gmail.com\n612-508-9554 \nTom Barnett, MD\nSupervising physician, Surgical Associates; Dover, DE\n302-674-0600",
      //     HtmlResume:
      //       '\n<html>\n    <head>\n        <meta http-equiv="Content-Type" content="text/html; charset=utf-8" />\n        <meta http-equiv="Content-Style-Type" content="text/css" />\n        <meta name="generator" content="Aspose.Words for Java 23.3.0" />\n        <title>TIBERIO M</title>\n    </head>\n    <body style="font-family:\'Times New Roman\'; font-size:12pt">\n        <div>\n            <p style="margin-top:0pt; margin-bottom:0pt; text-align:center; font-size:11pt">\n                <span style="font-family:Calibri; font-weight:bold; -aw-import:ignore"> </span>\n            </p>\n            <p style="margin-top:0pt; margin-bottom:0pt; font-size:16pt">\n                <span style="font-family:Calibri; font-weight:bold">John Deo</span>\n            </p>\n            <h1 style="margin-top:0pt; margin-bottom:0pt; page-break-after:avoid; font-size:11pt">\n                <span style="font-family:Calibri; font-weight:normal; -aw-import:ignore"> </span>\n            </h1>\n            <h1 style="margin-top:0pt; margin-bottom:0pt; page-break-after:avoid; font-size:11pt">\n                <span style="font-family:Calibri; text-decoration:underline">Address</span>\n                <span style="width:35.3pt; font-family:Calibri; font-weight:normal; display:inline-block"> </span>\n                <span style="width:36pt; font-family:Calibri; font-weight:normal; display:inline-block"> </span>\n                <span style="width:36pt; font-family:Calibri; font-weight:normal; display:inline-block"> </span>\n                <span style="width:36pt; font-family:Calibri; font-weight:normal; display:inline-block"> </span>\n                <span style="width:36pt; font-family:Calibri; font-weight:normal; display:inline-block"> </span>\n                <span style="width:36pt; font-family:Calibri; font-weight:normal; display:inline-block"> </span>\n                <span style="width:36pt; font-family:Calibri; font-weight:normal; display:inline-block"> </span>\n            </h1>\n            <p style="margin-top:0pt; margin-bottom:0pt; font-size:11pt">\n                <span style="font-family:Calibri">2915 John R St. Apt 306</span>\n                <span style="width:2.36pt; font-family:Calibri; display:inline-block"> </span>\n                <span style="width:36pt; font-family:Calibri; display:inline-block"> </span>\n                <span style="font-family:Calibri; -aw-import:spaces"> </span>\n                <span style="width:18.59pt; font-family:Calibri; display:inline-block"> </span>\n                <span style="width:36pt; font-family:Calibri; display:inline-block"> </span>\n                <span style="width:36pt; font-family:Calibri; display:inline-block"> </span>\n            </p>\n            <p style="margin-top:0pt; margin-bottom:0pt; font-size:11pt">\n                <span style="font-family:Calibri">Detroit, MI USA 48201</span>\n            </p>\n            <p style="margin-top:0pt; margin-bottom:0pt; font-size:11pt">\n                <span style="font-family:Calibri; -aw-import:ignore"> </span>\n            </p>\n            <p style="margin-top:0pt; margin-bottom:0pt; font-size:11pt">\n                <span style="font-family:Calibri; font-weight:bold; text-decoration:underline">Permanent Address</span>\n            </p>\n            <p style="margin-top:0pt; margin-bottom:0pt; font-size:11pt">\n                <span style="font-family:Calibri">180 N Jefferson St. Apt 2703</span>\n            </p>\n            <p style="margin-top:0pt; margin-bottom:0pt; font-size:11pt">\n                <span style="font-family:Calibri">Chicago, IL USA 60661</span>\n                <span style="width:8.98pt; font-family:Calibri; font-weight:bold; display:inline-block"> </span>\n            </p>\n            <p style="margin-top:0pt; margin-bottom:0pt; font-size:11pt">\n                <span style="width:36pt; font-family:Calibri; font-weight:bold; display:inline-block"> </span>\n                <span style="width:36pt; font-family:Calibri; font-weight:bold; display:inline-block"> </span>\n                <span style="width:36pt; font-family:Calibri; font-weight:bold; display:inline-block"> </span>\n                <span style="width:36pt; font-family:Calibri; font-weight:bold; display:inline-block"> </span>\n                <span style="width:36pt; font-family:Calibri; font-weight:bold; display:inline-block"> </span>\n            </p>\n            <h2 style="margin-top:0pt; margin-bottom:0pt; page-break-after:avoid; font-size:11pt">\n                <span style="font-family:Calibri; text-decoration:underline">Contact Information</span>\n                <span style="width:15.36pt; font-family:Calibri; font-weight:normal; display:inline-block"> </span>\n                <span style="width:36pt; font-family:Calibri; font-weight:normal; display:inline-block"> </span>\n                <span style="width:36pt; font-family:Calibri; font-weight:normal; display:inline-block"> </span>\n                <span style="width:36pt; font-family:Calibri; font-weight:normal; display:inline-block"> </span>\n                <span style="width:36pt; font-family:Calibri; font-weight:normal; display:inline-block"> </span>\n                <span style="width:36pt; font-family:Calibri; font-weight:normal; display:inline-block"> </span>\n            </h2>\n            <p style="margin-top:0pt; margin-bottom:0pt; font-size:11pt">\n                <span style="font-family:Calibri">Mobile: 1234567890</span>\n                <span style="font-family:Calibri; -aw-import:spaces"> </span>\n                <span style="width:2.88pt; font-family:Calibri; display:inline-block"> </span>\n                <span style="width:36pt; font-family:Calibri; display:inline-block"> </span>\n                <span style="width:36pt; font-family:Calibri; display:inline-block"> </span>\n                <span style="width:36pt; font-family:Calibri; display:inline-block"> </span>\n                <span style="width:36pt; font-family:Calibri; display:inline-block"> </span>\n                <span style="width:36pt; font-family:Calibri; display:inline-block"> </span>\n            </p>\n            <p style="margin-top:0pt; margin-bottom:0pt; font-size:11pt">\n                <span style="font-family:Calibri">Phone: 200-600-3000</span>\n            </p>\n            <p style="margin-top:0pt; margin-bottom:0pt; font-size:11pt">\n                <span style="font-family:Calibri">Fax: +1-212-9876000</span>\n                <span style="width:13.94pt; font-family:Calibri; display:inline-block"> </span>\n                <span style="width:36pt; font-family:Calibri; display:inline-block"> </span>\n                <span style="width:36pt; font-family:Calibri; display:inline-block"> </span>\n                <span style="width:36pt; font-family:Calibri; display:inline-block"> </span>\n                <span style="width:36pt; font-family:Calibri; display:inline-block"> </span>\n            </p>\n            <p style="margin-top:0pt; margin-bottom:0pt">\n                <span style="font-family:Calibri; font-size:11pt">Email: </span>\n                <a href="mailto:Johndeo@rchilli.com" style="text-decoration:none">\n                    <span style="font-family:Calibri; font-size:11pt; text-decoration:underline; color:#0000ff">Johndeo@rchilli.com</span>\n                </a>\n            </p>\n            <p style="margin-top:0pt; margin-bottom:0pt">\n                <a href="mailto:John75@xyz.com" style="text-decoration:none">\n                    <span style="font-family:Calibri; font-size:11pt; text-decoration:underline; color:#0000ff">John75@xyz.com</span>\n                </a>\n            </p>\n            <p style="margin-top:0pt; margin-bottom:0pt; font-size:11pt">\n                <span style="font-family:Calibri; color:#0000ff; -aw-import:ignore"> </span>\n            </p>\n            <p style="margin-top:0pt; margin-bottom:0pt; font-size:11pt">\n                <span style="font-family:Calibri; color:#0000ff; -aw-import:ignore"> </span>\n            </p>\n            <p style="margin-top:0pt; margin-bottom:0pt; font-size:11pt">\n                <span style="font-family:Calibri; color:#0000ff; -aw-import:ignore"> </span>\n            </p>\n            <p style="margin-top:0pt; margin-bottom:0pt; font-size:11pt">\n                <span style="font-family:Calibri; font-weight:bold">LinkedIn ID</span>\n            </p>\n            <p style="margin-top:0pt; margin-bottom:0pt; font-size:11pt">\n                <span style="font-family:Calibri">Url: </span>\n                <a href="https://www.linkedin.com/Johndeo/" style="text-decoration:none">\n                    <span style="font-family:Calibri; text-decoration:underline; color:#0000ff">https://www.linkedin.com/Johndeo/</span>\n                </a>\n            </p>\n            <p style="margin-top:0pt; margin-bottom:0pt; font-size:11pt">\n                <span style="font-family:Calibri; font-weight:bold">Facebook ID</span>\n            </p>\n            <p style="margin-top:0pt; margin-bottom:0pt; font-size:11pt">\n                <span style="font-family:Calibri">Url: </span>\n                <a href="https://www.facebook.com/Johndeo%20" style="text-decoration:none">\n                    <span style="font-family:Arial; font-size:10pt; text-decoration:underline; color:#0000ff">https://www.facebook.com/Johndeo </span>\n                </a>\n            </p>\n            <p style="margin-top:0pt; margin-bottom:0pt; font-size:11pt">\n                <span style="font-family:Calibri; font-weight:bold">Twitter ID</span>\n            </p>\n            <p style="margin-top:0pt; margin-bottom:0pt; font-size:11pt">\n                <span style="font-family:Calibri">Url: </span>\n                <a href="https://twitter.com/Johndeo%20" style="text-decoration:none">\n                    <span style="font-family:Arial; font-size:10pt; text-decoration:underline; color:#0000ff">https://twitter.com/Johndeo </span>\n                </a>\n            </p>\n            <p style="margin-top:0pt; margin-bottom:0pt; font-size:10pt">\n                <span style="font-family:Arial; color:#263238">https://www.facebook.com/olek.szadkowski</span>\n            </p>\n            <p style="margin-top:0pt; margin-bottom:0pt; font-size:11pt">\n                <span style="width:36pt; font-family:Calibri; display:inline-block"> </span>\n                <span style="width:36pt; font-family:Calibri; display:inline-block"> </span>\n                <span style="width:36pt; font-family:Calibri; display:inline-block"> </span>\n                <span style="width:36pt; font-family:Calibri; display:inline-block"> </span>\n            </p>\n            <p style="margin-top:0pt; margin-bottom:0pt; font-size:11pt">\n                <span style="width:36pt; font-family:Calibri; display:inline-block"> </span>\n                <span style="width:36pt; font-family:Calibri; display:inline-block"> </span>\n                <span style="width:36pt; font-family:Calibri; display:inline-block"> </span>\n                <span style="width:36pt; font-family:Calibri; display:inline-block"> </span>\n                <span style="width:36pt; font-family:Calibri; display:inline-block"> </span>\n                <span style="width:36pt; font-family:Calibri; display:inline-block"> </span>\n                <span style="width:36pt; font-family:Calibri; display:inline-block"> </span>\n                <span style="width:36pt; font-family:Calibri; display:inline-block"> </span>\n            </p>\n            <h2 style="margin-top:0pt; margin-bottom:0pt; page-break-after:avoid; font-size:11pt">\n                <span style="font-family:Calibri; -aw-import:ignore"> </span>\n            </h2>\n            <p style="margin-top:0pt; margin-bottom:0pt; font-size:11pt">\n                <span style="font-family:Calibri; -aw-import:ignore"> </span>\n            </p>\n            <p style="margin-top:0pt; margin-bottom:0pt; font-size:11pt">\n                <span style="font-family:Calibri; -aw-import:ignore"> </span>\n            </p>\n            <p style="margin-top:0pt; margin-bottom:0pt; font-size:11pt">\n                <span style="font-family:Calibri; -aw-import:ignore"> </span>\n            </p>\n            <p style="margin-top:0pt; margin-bottom:0pt; font-size:11pt">\n                <span style="font-family:Calibri; -aw-import:ignore"> </span>\n            </p>\n            <p style="margin-top:0pt; margin-bottom:0pt; font-size:11pt">\n                <span style="font-family:Calibri; font-weight:bold; text-decoration:underline">Objective</span>\n            </p>\n            <p style="margin-top:0pt; margin-bottom:0pt; font-size:11pt">\n                <span style="font-family:Calibri">Motivated Board-Certified Hospitalist seeking gainful employment</span>\n                <br />\n                <span style="font-family:Calibri">within an outpatient adult medical practice. Experienced in working in diverse</span>\n                <br />\n                <span style="font-family:Calibri">healthcare settings. Able to work on own initiative and as part of a team. Dedicated to</span>\n                <br />\n                <span style="font-family:Calibri">maintaining quality medical practice standards.</span>\n            </p>\n            <p style="margin-top:0pt; margin-bottom:0pt; font-size:11pt">\n                <span style="font-family:Calibri; -aw-import:ignore"> </span>\n            </p>\n            <p style="margin-top:0pt; margin-bottom:0pt; font-size:11pt">\n                <span style="font-family:Calibri; -aw-import:ignore"> </span>\n            </p>\n            <h2 style="margin-top:0pt; margin-bottom:0pt; page-break-after:avoid; font-size:11pt">\n                <span style="font-family:Calibri; text-decoration:underline">Skills</span>\n            </h2>\n            <p style="margin-top:0pt; margin-bottom:0pt; font-size:11pt">\n                <span style="font-family:Calibri; color:#222222; background-color:#ffffff">Good communication skills are essential for interventional cardiologists. As their work is physically intricate, so must be their communication with other medical personnel as they perform complex cardiac procedures. These cardiologists must also explain the procedures to their patients in language they can understand. Pre- and post-catheterization care of patients involves communication skills being used by cardiologists for evaluations and explanations.</span>\n            </p>\n            <p style="margin-top:0pt; margin-bottom:0pt; font-size:11pt">\n                <span style="font-family:Calibri; color:#333333; background-color:#ffffff">Medicine and Dentistry - Knowledge of the information and techniques needed to diagnose and treat human injuries, diseases, and deformities. This includes symptoms, treatment alternatives, drug properties and interactions, and preventive health-care measures.</span>\n            </p>\n            <div style="margin-left:18pt; background-color:#ffffff">\n                <p style="margin-top:0pt; margin-left:18pt; margin-bottom:0pt; text-indent:-18pt; font-size:11pt; -aw-import:list-item; -aw-list-level-number:0; -aw-list-number-format:\'•\'; -aw-list-number-styles:\'bullet\'; -aw-list-padding-sml:13.4pt">\n                    <span style="-aw-import:ignore">\n                        <span style="font-family:Symbol; font-size:10pt; color:#414042">•</span>\n                        <span style="width:13.4pt; font:7pt \'Times New Roman\'; display:inline-block; -aw-import:spaces"> </span>\n                    </span>\n                    <span style="font-family:Calibri; color:#414042">Scheduling patient appointments</span>\n                </p>\n            </div>\n            <div style="margin-left:18pt; background-color:#ffffff">\n                <p style="margin-top:0pt; margin-left:18pt; margin-bottom:0pt; text-indent:-18pt; font-size:11pt; -aw-import:list-item; -aw-list-level-number:0; -aw-list-number-format:\'•\'; -aw-list-number-styles:\'bullet\'; -aw-list-padding-sml:13.4pt">\n                    <span style="-aw-import:ignore">\n                        <span style="font-family:Symbol; font-size:10pt; color:#414042">•</span>\n                        <span style="width:13.4pt; font:7pt \'Times New Roman\'; display:inline-block; -aw-import:spaces"> </span>\n                    </span>\n                    <span style="font-family:Calibri; color:#414042">Maintaining medical records, and billing and coding information for insurance</span>\n                </p>\n            </div>\n            <div style="margin-left:18pt; background-color:#ffffff">\n                <p style="margin-top:0pt; margin-left:18pt; margin-bottom:0pt; text-indent:-18pt; font-size:11pt; -aw-import:list-item; -aw-list-level-number:0; -aw-list-number-format:\'•\'; -aw-list-number-styles:\'bullet\'; -aw-list-padding-sml:13.4pt">\n                    <span style="-aw-import:ignore">\n                        <span style="font-family:Symbol; font-size:10pt; color:#414042">•</span>\n                        <span style="width:13.4pt; font:7pt \'Times New Roman\'; display:inline-block; -aw-import:spaces"> </span>\n                    </span>\n                    <span style="font-family:Calibri; color:#414042">Preparing patients for examination</span>\n                </p>\n            </div>\n            <div style="margin-left:18pt; background-color:#ffffff">\n                <p style="margin-top:0pt; margin-left:18pt; margin-bottom:0pt; text-indent:-18pt; font-size:11pt; -aw-import:list-item; -aw-list-level-number:0; -aw-list-number-format:\'•\'; -aw-list-number-styles:\'bullet\'; -aw-list-padding-sml:13.4pt">\n                    <span style="-aw-import:ignore">\n                        <span style="font-family:Symbol; font-size:10pt; color:#414042">•</span>\n                        <span style="width:13.4pt; font:7pt \'Times New Roman\'; display:inline-block; -aw-import:spaces"> </span>\n                    </span>\n                    <span style="font-family:Calibri; color:#414042">Helping physicians with patient examinations</span>\n                </p>\n            </div>\n            <div style="margin-left:18pt; background-color:#ffffff">\n                <p style="margin-top:0pt; margin-left:18pt; margin-bottom:0pt; text-indent:-18pt; font-size:11pt; -aw-import:list-item; -aw-list-level-number:0; -aw-list-number-format:\'•\'; -aw-list-number-styles:\'bullet\'; -aw-list-padding-sml:13.4pt">\n                    <span style="-aw-import:ignore">\n                        <span style="font-family:Symbol; font-size:10pt; color:#414042">•</span>\n                        <span style="width:13.4pt; font:7pt \'Times New Roman\'; display:inline-block; -aw-import:spaces"> </span>\n                    </span>\n                    <span style="font-family:Calibri; color:#414042">Taking and recording vital signs, such as blood pressure</span>\n                </p>\n            </div>\n            <div style="margin-left:18pt; background-color:#ffffff">\n                <p style="margin-top:0pt; margin-left:18pt; margin-bottom:0pt; text-indent:-18pt; font-size:11pt; -aw-import:list-item; -aw-list-level-number:0; -aw-list-number-format:\'•\'; -aw-list-number-styles:\'bullet\'; -aw-list-padding-sml:13.4pt">\n                    <span style="-aw-import:ignore">\n                        <span style="font-family:Symbol; font-size:10pt; color:#414042">•</span>\n                        <span style="width:13.4pt; font:7pt \'Times New Roman\'; display:inline-block; -aw-import:spaces"> </span>\n                    </span>\n                    <span style="font-family:Calibri; color:#414042">Drawing blood</span>\n                </p>\n            </div>\n            <div style="margin-left:18pt; background-color:#ffffff">\n                <p style="margin-top:0pt; margin-left:18pt; margin-bottom:0pt; text-indent:-18pt; font-size:11pt; -aw-import:list-item; -aw-list-level-number:0; -aw-list-number-format:\'•\'; -aw-list-number-styles:\'bullet\'; -aw-list-padding-sml:13.4pt">\n                    <span style="-aw-import:ignore">\n                        <span style="font-family:Symbol; font-size:10pt; color:#414042">•</span>\n                        <span style="width:13.4pt; font:7pt \'Times New Roman\'; display:inline-block; -aw-import:spaces"> </span>\n                    </span>\n                    <span style="font-family:Calibri; color:#414042">Preparing blood samples for laboratory tests</span>\n                </p>\n            </div>\n            <div style="margin-left:18pt; background-color:#ffffff">\n                <p style="margin-top:0pt; margin-left:18pt; margin-bottom:0pt; text-indent:-18pt; font-size:11pt; -aw-import:list-item; -aw-list-level-number:0; -aw-list-number-format:\'•\'; -aw-list-number-styles:\'bullet\'; -aw-list-padding-sml:13.4pt">\n                    <span style="-aw-import:ignore">\n                        <span style="font-family:Symbol; font-size:10pt; color:#414042">•</span>\n                        <span style="width:13.4pt; font:7pt \'Times New Roman\'; display:inline-block; -aw-import:spaces"> </span>\n                    </span>\n                    <span style="font-family:Calibri; color:#414042">Giving patients injections or medications as directed by a physician (in some states) </span>\n                </p>\n            </div>\n            <p style="margin-top:0pt; margin-bottom:0pt">\n                <span style="-aw-import:ignore"> </span>\n            </p>\n            <h2 style="margin-top:0pt; margin-bottom:0pt; page-break-after:avoid; font-size:11pt">\n                <span style="font-family:Calibri; text-decoration:underline">Education and Training</span>\n            </h2>\n            <p style="margin-top:0pt; margin-bottom:0pt; font-size:11pt">\n                <span style="font-family:Calibri">2005 - 2009 </span>\n                <span style="width:16.57pt; font-family:Calibri; display:inline-block"> </span>\n                <span style="font-family:Calibri">-- St. George\'s University School of Medicine, New Haven, CT, USA</span>\n            </p>\n            <p style="margin-top:0pt; margin-bottom:0pt; font-size:11pt">\n                <span style="font-family:Calibri; -aw-import:spaces"> </span>\n                <span style="font-family:Calibri">-- St. George\'s School of Medicine, New Haven, CT, USA</span>\n            </p>\n            <p style="margin-top:0pt; margin-left:72pt; margin-bottom:0pt; font-size:11pt">\n                <span style="font-family:Calibri">-- Doctor of Medicine degree, 3.5 CGPA</span>\n            </p>\n            <p style="margin-top:0pt; margin-left:72pt; margin-bottom:0pt; font-size:11pt">\n                <span style="font-family:Calibri; -aw-import:ignore"> </span>\n            </p>\n            <p style="margin-top:0pt; margin-bottom:0pt; font-size:11pt">\n                <span style="font-family:Calibri">1998 - 2002</span>\n                <span style="width:19.06pt; font-family:Calibri; display:inline-block"> </span>\n                <span style="font-family:Calibri">-- Yale University, New Haven, CT, USA</span>\n            </p>\n            <p style="margin-top:0pt; margin-bottom:0pt; font-size:11pt">\n                <span style="width:36pt; font-family:Calibri; display:inline-block"> </span>\n                <span style="font-family:Calibri; -aw-import:spaces"> </span>\n                <span style="width:28.54pt; font-family:Calibri; display:inline-block"> </span>\n                <span style="font-family:Calibri">-- Bachelor of Science 3.97 CGPA </span>\n            </p>\n            <p style="margin-top:0pt; margin-bottom:0pt; font-size:11pt">\n                <span style="font-family:Calibri; -aw-import:spaces"> </span>\n                <span style="font-family:Calibri; -aw-import:spaces"> </span>\n                <span style="font-family:Calibri; -aw-import:spaces"> </span>\n                <span style="font-family:Calibri">Molecular, Cellular and Developmental Biology</span>\n            </p>\n            <p style="margin-top:0pt; margin-bottom:0pt; font-size:11pt">\n                <span style="font-family:Calibri; -aw-import:ignore"> </span>\n            </p>\n            <p style="margin-top:0pt; margin-bottom:0pt; font-size:11pt">\n                <span style="font-family:Calibri">1997 - 1998</span>\n                <span style="font-family:Calibri; -aw-import:spaces"> </span>\n                <span style="font-family:Calibri">-- Secondary Education, Carnegie Vanguard High School, Houston, Texas, USA</span>\n            </p>\n            <p style="margin-top:0pt; margin-bottom:0pt; font-size:11pt">\n                <span style="font-family:Calibri; -aw-import:spaces"> </span>\n            </p>\n            <p style="margin-top:0pt; margin-left:90pt; margin-bottom:0pt; font-size:11pt">\n                <span style="font-family:Calibri; -aw-import:ignore"> </span>\n            </p>\n            <p style="margin-top:0pt; margin-bottom:0pt; font-size:11pt">\n                <span style="font-family:Calibri; -aw-import:ignore"> </span>\n            </p>\n            <h2 style="margin-top:0pt; margin-bottom:0pt; page-break-after:avoid; font-size:11pt">\n                <span style="font-family:Calibri; -aw-import:ignore"> </span>\n            </h2>\n            <h2 style="margin-top:0pt; margin-bottom:0pt; page-break-after:avoid; font-size:11pt">\n                <span style="font-family:Calibri; text-decoration:underline">Honors and Awards</span>\n            </h2>\n            <p style="margin-top:0pt; margin-bottom:0pt; font-size:11pt">\n                <span style="font-family:Calibri">Associated with Medical- Resident of the Year Award - NYU Department of Medicine 2013</span>\n                <br />\n                <span style="font-family:Calibri">Volunteer Service Award - NYU Department of Medicine 2012</span>\n                <br />\n                <span style="font-family:Calibri">Intern of the Year Award - NYU Department of Medicine 2011</span>\n                <br />\n                <span style="font-family:Calibri; -aw-import:ignore"> </span>\n            </p>\n            <p style="margin-top:0pt; margin-bottom:0pt; font-size:11pt">\n                <span style="font-family:Calibri; -aw-import:ignore"> </span>\n            </p>\n            <h2 style="margin-top:0pt; margin-bottom:0pt; page-break-after:avoid; font-size:11pt">\n                <span style="font-family:Calibri; text-decoration:underline">Certification</span>\n            </h2>\n            <p style="margin-top:0pt; margin-bottom:0pt; font-size:11pt">\n                <span style="font-family:Calibri">Oct 2016</span>\n                <span style="font-family:Calibri; -aw-import:spaces"> </span>\n                <span style="font-family:Calibri">-- National Board Certification by NCCPA. Expire 2020</span>\n            </p>\n            <p style="margin-top:0pt; margin-bottom:0pt; font-size:11pt">\n                <span style="font-family:Calibri">June 2017</span>\n                <span style="font-family:Calibri; -aw-import:spaces"> </span>\n                <span style="font-family:Calibri">--Certified in Gerontology, DE County Community College, Expire 07/2025</span>\n                <br />\n                <span style="font-family:Calibri; -aw-import:ignore"> </span>\n            </p>\n            <p style="margin-top:0pt; margin-bottom:0pt; font-size:11pt">\n                <span style="font-family:Calibri; -aw-import:ignore"> </span>\n            </p>\n            <h3 style="margin-top:0pt; margin-bottom:0pt; page-break-after:avoid; font-size:11pt">\n                <span style="font-family:Calibri; text-decoration:underline">Publications</span>\n            </h3>\n            <p style="margin-top:0pt; margin-bottom:0pt; font-size:11pt">\n                <span style="font-family:Calibri; text-decoration:underline">Peer Reviewed Journal Articles</span>\n                <span style="font-family:Calibri">:</span>\n            </p>\n            <p style="margin-top:0pt; margin-bottom:0pt; text-indent:36pt; font-size:11pt">\n                <span style="font-family:Calibri; font-weight:bold">Tiberio M Frisoli</span>\n                <span style="font-family:Calibri">, Michele Voeltz. Structural Heart Disease Monograph in </span>\n                <span style="font-family:Calibri; font-style:italic">Clinical Updates in Women\'s HealthCare</span>\n                <span style="font-family:Calibri">. American College of Obstetricians and Gynecologists. </span>\n            </p>\n            <p style="margin-top:0pt; margin-bottom:0pt; text-indent:36pt; font-size:11pt">\n                <span style="font-family:Calibri; -aw-import:ignore"> </span>\n            </p>\n            <p style="margin-top:0pt; margin-bottom:0pt; text-indent:36pt; font-size:11pt">\n                <span style="font-family:Calibri">Greenbaum AB,</span>\n                <span style="font-family:Calibri; font-weight:bold"> Frisoli TM. </span>\n                <span style="font-family:Calibri">Editorial:</span>\n                <span style="font-family:Calibri; font-weight:bold"> </span>\n                <span style="font-family:Calibri">Surgical vs Transcatheter Paravalvular Leak Repair. </span>\n                <span style="font-family:Calibri; font-style:italic">JACC: Interventions</span>\n                <span style="font-family:Calibri">; Accepted, in press</span>\n            </p>\n            <p style="margin-top:0pt; margin-bottom:0pt; text-indent:36pt; font-size:11pt">\n                <span style="font-family:Calibri; font-weight:bold; -aw-import:ignore"> </span>\n            </p>\n            <p style="margin-top:0pt; margin-bottom:0pt; font-size:11pt">\n                <span style="font-family:Calibri; -aw-import:ignore"> </span>\n            </p>\n            <p style="margin-top:0pt; margin-bottom:0pt; font-size:11pt">\n                <span style="font-family:Calibri; -aw-import:ignore"> </span>\n            </p>\n            <p style="margin-top:0pt; margin-bottom:0pt; font-size:11pt">\n                <span style="font-family:Calibri; -aw-import:ignore"> </span>\n            </p>\n            <p style="margin-top:0pt; margin-bottom:0pt; font-size:11pt">\n                <span style="font-family:Calibri; font-weight:bold; text-decoration:underline">Work Experience</span>\n            </p>\n            <p style="margin-top:0pt; margin-bottom:0pt; font-size:11pt">\n                <span style="font-family:Calibri">7/2016 - 12/2017 -- Henry Ford Hospital, Detroit, MI, USA - Cardiologist</span>\n            </p>\n            <ul type="circle" style="margin:0pt; padding-left:0pt">\n                <li style="margin-left:119.6pt; padding-left:6.4pt; font-family:serif; font-size:11pt; -aw-font-family:\'Courier New\'; -aw-font-weight:normal; -aw-number-format:\'o\'">\n                    <span style="font-family:Calibri">Examine patients and assess their condition.</span>\n                </li>\n                <li style="margin-left:119.6pt; padding-left:6.4pt; font-family:serif; font-size:11pt; -aw-font-family:\'Courier New\'; -aw-font-weight:normal; -aw-number-format:\'o\'">\n                    <span style="font-family:Calibri">Give health advice to patients.</span>\n                </li>\n            </ul>\n            <p style="margin-top:0pt; margin-left:126pt; margin-bottom:0pt; font-size:11pt">\n                <span style="font-family:Calibri; -aw-import:ignore"> </span>\n            </p>\n            <p style="margin-top:0pt; margin-bottom:0pt; font-size:11pt">\n                <span style="font-family:Calibri">2013 - 2016</span>\n                <span style="width:16.95pt; font-family:Calibri; display:inline-block"> </span>\n                <span style="font-family:Calibri"> -- Allegiance Health, Detroit, MI</span>\n            </p>\n            <ul type="circle" style="margin:0pt; padding-left:0pt">\n                <li style="margin-left:119.6pt; padding-left:6.4pt; font-family:serif; font-size:11pt; -aw-font-family:\'Courier New\'; -aw-font-weight:normal; -aw-number-format:\'o\'">\n                    <span style="font-family:Calibri">Hospitalist, Clinical Decision Unit Physician</span>\n                </li>\n            </ul>\n            <p style="margin-top:0pt; margin-left:36pt; margin-bottom:0pt; text-indent:36pt; font-size:11pt">\n                <span style="font-family:Calibri">Methodology, Clinical Research, Medical Research, Interpreting Medical Research</span>\n            </p>\n            <p style="margin-top:0pt; margin-left:126pt; margin-bottom:0pt; font-size:11pt">\n                <span style="font-family:Calibri; -aw-import:ignore"> </span>\n            </p>\n            <p style="margin-top:0pt; margin-bottom:0pt; font-size:11pt">\n                <span style="font-family:Calibri">2003 - 2005 </span>\n                <span style="width:16.57pt; font-family:Calibri; display:inline-block"> </span>\n                <span style="font-family:Calibri"> -- Kaplan Inc. Hanover, NJ</span>\n            </p>\n            <ul type="circle" style="margin:0pt; padding-left:0pt">\n                <li style="margin-left:119.6pt; padding-left:6.4pt; font-family:serif; font-size:11pt; -aw-font-family:\'Courier New\'; -aw-font-weight:normal; -aw-number-format:\'o\'">\n                    <span style="font-family:Calibri">Tutor, classroom teacher for MCAT and SAT preparatory courses</span>\n                </li>\n            </ul>\n            <p style="margin-top:0pt; margin-bottom:0pt; font-size:11pt">\n                <span style="font-family:Calibri; -aw-import:ignore"> </span>\n            </p>\n            <p style="margin-top:0pt; margin-bottom:0pt; font-size:11pt">\n                <span style="font-family:Calibri">2003 - 2005</span>\n                <span style="width:19.06pt; font-family:Calibri; display:inline-block"> </span>\n                <span style="font-family:Calibri"> -- Estelle Finkel Associates, Livingston, NJ</span>\n            </p>\n            <ul type="circle" style="margin:0pt; padding-left:0pt">\n                <li style="margin-left:119.6pt; padding-left:6.4pt; font-family:serif; font-size:11pt; -aw-font-family:\'Courier New\'; -aw-font-weight:normal; -aw-number-format:\'o\'">\n                    <span style="font-family:Calibri">Tutor, High School students for Advanced Placement science / math exams</span>\n                </li>\n            </ul>\n            <p style="margin-top:0pt; margin-left:126pt; margin-bottom:0pt; font-size:11pt">\n                <span style="font-family:Calibri; -aw-import:ignore"> </span>\n            </p>\n            <p style="margin-top:0pt; margin-bottom:0pt; font-size:11pt">\n                <span style="font-family:Calibri">2000-2003</span>\n                <span style="width:24.03pt; font-family:Calibri; display:inline-block"> </span>\n                <span style="font-family:Calibri"> -- Market Measures, Intern. Livingston, NJ</span>\n            </p>\n            <ul type="circle" style="margin:0pt; padding-left:0pt">\n                <li style="margin-left:119.6pt; padding-left:6.4pt; font-family:serif; font-size:11pt; -aw-font-family:\'Courier New\'; -aw-font-weight:normal; -aw-number-format:\'o\'">\n                    <span style="font-family:Calibri">Created PowerPoint presentations for this market research and analysis firm</span>\n                </li>\n            </ul>\n            <p style="margin-top:0pt; margin-left:126pt; margin-bottom:0pt; font-size:11pt">\n                <span style="font-family:Calibri; -aw-import:ignore"> </span>\n            </p>\n            <p style="margin-top:0pt; margin-bottom:0pt; font-size:11pt">\n                <span style="font-family:Calibri">1999 - 2000</span>\n                <span style="width:19.06pt; font-family:Calibri; display:inline-block"> </span>\n                <span style="font-family:Calibri"> -- Yale University, Tutor. New Haven, CT</span>\n            </p>\n            <ul type="circle" style="margin:0pt; padding-left:0pt">\n                <li style="margin-left:119.6pt; padding-left:6.4pt; font-family:serif; font-size:11pt; -aw-font-family:\'Courier New\'; -aw-font-weight:normal; -aw-number-format:\'o\'">\n                    <span style="font-family:Calibri">Tutor for students in Italian language courses</span>\n                </li>\n            </ul>\n            <p style="margin-top:0pt; margin-bottom:0pt; font-size:11pt">\n                <span style="font-family:Calibri; -aw-import:ignore"> </span>\n            </p>\n            <p style="margin-top:0pt; margin-bottom:0pt; font-size:11pt">\n                <span style="font-family:Calibri; -aw-import:ignore"> </span>\n            </p>\n            <h2 style="margin-top:0pt; margin-bottom:0pt; page-break-after:avoid; font-size:11pt">\n                <span style="font-family:Calibri; text-decoration:underline">Languages</span>\n            </h2>\n            <p style="margin-top:0pt; margin-bottom:0pt; font-size:11pt">\n                <span style="font-family:Calibri">Languages: Italian (fluent) </span>\n            </p>\n            <p style="margin-top:0pt; margin-bottom:0pt; font-size:11pt">\n                <span style="font-family:Calibri">Spanish (proficient) </span>\n            </p>\n            <p style="margin-top:0pt; margin-bottom:0pt; font-size:11pt">\n                <span style="font-family:Calibri">French (proficient) </span>\n            </p>\n            <p style="margin-top:0pt; margin-bottom:0pt; font-size:11pt">\n                <span style="font-family:Calibri; -aw-import:ignore"> </span>\n            </p>\n            <p style="margin-top:0pt; margin-bottom:0pt; font-size:11pt">\n                <span style="font-family:Calibri; font-weight:bold; text-decoration:underline">Hobbies</span>\n            </p>\n            <p style="margin-top:0pt; margin-bottom:0pt; font-size:11pt">\n                <span style="font-family:Calibri">Travel, Soccer/Tennis/Basketball, Opera, Cooking, Winemaking</span>\n            </p>\n            <p style="margin-top:0pt; margin-bottom:0pt; font-size:11pt">\n                <span style="font-family:Calibri; -aw-import:ignore"> </span>\n            </p>\n            <p style="margin-top:0pt; margin-bottom:0pt; font-size:11pt">\n                <span style="font-family:Calibri; font-weight:bold; text-decoration:underline">Personal Data</span>\n            </p>\n            <p style="margin-top:0pt; margin-bottom:0pt; font-size:11pt">\n                <span style="font-family:Calibri">Full Name: John Deo</span>\n            </p>\n            <p style="margin-top:0pt; margin-bottom:0pt; font-size:11pt">\n                <span style="font-family:Calibri">Date of Birth: March 13, 1980</span>\n            </p>\n            <p style="margin-top:0pt; margin-bottom:0pt; font-size:11pt">\n                <a name="_Hlk20400214">\n                    <span style="font-family:Calibri">Marital Status: Single</span>\n                </a>\n            </p>\n            <p style="margin-top:0pt; margin-bottom:0pt; font-size:11pt">\n                <span style="font-family:Calibri">Gender: Female</span>\n            </p>\n            <p style="margin-top:0pt; margin-bottom:0pt; font-size:11pt">\n                <span style="font-family:Calibri">Nationality: USA</span>\n            </p>\n            <p style="margin-top:0pt; margin-bottom:0pt; font-size:11pt">\n                <span style="-aw-bookmark-end:_Hlk20400214"></span>\n                <span style="font-family:Calibri">Father Name: Charlene Deo</span>\n            </p>\n            <p style="margin-top:0pt; margin-bottom:0pt; font-size:11pt">\n                <span style="font-family:Calibri">Mother Name: Amanda Deo</span>\n            </p>\n            <p style="margin-top:0pt; margin-bottom:0pt; font-size:11pt">\n                <span style="font-family:Calibri">Visa: J1</span>\n            </p>\n            <p style="margin-top:0pt; margin-bottom:0pt; font-size:11pt">\n                <span style="font-family:Calibri">Licenses</span>\n                <span style="font-family:Calibri; font-weight:bold">: </span>\n                <span style="font-family:Calibri">USA Medical license</span>\n            </p>\n            <p style="margin-top:0pt; margin-bottom:0pt; font-size:11pt">\n                <a name="_Hlk20400574">\n                    <span style="font-family:Calibri">Passport Details</span>\n                </a>\n            </p>\n            <p style="margin-top:0pt; margin-bottom:0pt; font-size:11pt">\n                <span style="font-family:Calibri">Passport Number: 31195884</span>\n            </p>\n            <p style="margin-top:0pt; margin-bottom:0pt; font-size:11pt">\n                <span style="font-family:Calibri">Date of Issue: 18 Sept. 2008</span>\n            </p>\n            <p style="margin-top:0pt; margin-bottom:0pt; font-size:11pt">\n                <span style="font-family:Calibri">Expiry Date: 5 June 2021</span>\n                <span style="-aw-bookmark-end:_Hlk20400574"></span>\n            </p>\n            <p style="margin-top:0pt; margin-bottom:0pt; font-size:11pt">\n                <a name="_Hlk20400621">\n                    <span style="font-family:Calibri">Place of Issue: United states of America</span>\n                </a>\n            </p>\n            <p style="margin-top:0pt; margin-bottom:0pt; font-size:11pt">\n                <span style="-aw-bookmark-end:_Hlk20400621"></span>\n                <span style="font-family:Calibri">Pan No: ADPAR9789T</span>\n            </p>\n            <p style="margin-top:0pt; margin-bottom:0pt; font-size:11pt">\n                <span style="font-family:Calibri">Social Security No: 17946232</span>\n            </p>\n            <p style="margin-top:0pt; margin-bottom:0pt; font-size:11pt">\n                <a name="_Hlk20400635">\n                    <span style="font-family:Calibri">Current Location: Detroit, MI, USA</span>\n                </a>\n            </p>\n            <p style="margin-top:0pt; margin-bottom:0pt; font-size:11pt">\n                <span style="-aw-bookmark-end:_Hlk20400635"></span>\n                <span style="font-family:Calibri">Preferred Location: Chicago, IL, USA</span>\n            </p>\n            <p style="margin-top:0pt; margin-bottom:0pt; font-size:11pt">\n                <span style="font-family:Calibri">Availability: 1 Month</span>\n            </p>\n            <p style="margin-top:0pt; margin-bottom:0pt; font-size:11pt">\n                <a name="_Hlk20400679">\n                    <span style="font-family:Calibri">Current Salary: US $ 276800 per year</span>\n                </a>\n            </p>\n            <p style="margin-top:0pt; margin-bottom:0pt; font-size:11pt">\n                <span style="font-family:Calibri">Expected Salary: US $ 300000 per year</span>\n            </p>\n            <p style="margin-top:0pt; margin-bottom:0pt; font-size:11pt">\n                <span style="-aw-bookmark-end:_Hlk20400679"></span>\n                <span style="font-family:Calibri; -aw-import:ignore"> </span>\n            </p>\n            <p style="margin-top:0pt; margin-bottom:0pt; font-size:11pt">\n                <a name="_Hlk20400734">\n                    <span style="font-family:Calibri; font-weight:bold">References</span>\n                </a>\n                <br />\n                <span style="font-family:Calibri">Dean Dobbert, MD</span>\n                <br />\n                <span style="font-family:Calibri">Supervising physician, Express Care; Dover, DE</span>\n                <br />\n                <span style="font-family:Calibri">dedobbert@christianacare.org</span>\n                <br />\n                <span style="font-family:Calibri">302-236-7313 </span>\n            </p>\n            <p style="margin-top:0pt; margin-bottom:0pt; font-size:11pt">\n                <br />\n                <span style="font-family:Calibri">Benjamin Levy, DO</span>\n                <br />\n                <span style="font-family:Calibri">Supervising physician, Dover AFB; Dover, DE</span>\n                <br />\n                <span style="font-family:Calibri">ben.s.levy@gmail.com</span>\n                <br />\n                <span style="font-family:Calibri">612-508-9554 </span>\n            </p>\n            <p style="margin-top:0pt; margin-bottom:0pt; font-size:11pt">\n                <br />\n                <span style="font-family:Calibri">Tom Barnett, MD</span>\n                <br />\n                <span style="font-family:Calibri">Supervising physician, Surgical Associates; Dover, DE</span>\n                <br />\n                <span style="font-family:Calibri">302-674-0600</span>\n                <br />\n                <span style="font-family:Calibri; -aw-import:ignore"> </span>\n            </p>\n            <p style="margin-top:0pt; margin-bottom:0pt; font-size:11pt">\n                <span style="font-family:Calibri; -aw-import:ignore"> </span>\n            </p>\n            <p style="margin-top:0pt; margin-bottom:0pt; font-size:11pt">\n                <span style="font-family:Calibri; -aw-import:ignore"> </span>\n            </p>\n            <p style="margin-top:0pt; margin-bottom:0pt; font-size:11pt">\n                <span style="font-family:Calibri; -aw-import:ignore"> </span>\n            </p>\n        </div>\n    </body>\n</html>',
      //     CandidateImage: {
      //       CandidateImageData: '',
      //       CandidateImageFormat: '',
      //     },
      //     TemplateOutput: {
      //       TemplateOutputFileName: '',
      //       TemplateOutputData: '',
      //     },
      //     ApiInfo: {
      //       Metered: 'No',
      //       CreditLeft: '3000',
      //       AccountExpiryDate: '19/04/2024 18:11:19',
      //       BuildVersion: '8.0.0.2023.03.21',
      //     },
      //   },
      // };

      console.log('fileUrl', fileUrl);
      const parsedResume = await RChilliParseResume({
        url: fileUrl,
      });

      console.log('resumeData ', JSON.stringify(parsedResume));

      if (!isEmpty(parsedResume)) {
        const parsedEmailAddress = parsedResume.ResumeParserData.Email.filter((e) => !isEmpty(e.EmailAddress.trim())).map((e) =>
          e.EmailAddress.toLowerCase(),
        );
        const parsedContactNumbers = parsedResume.ResumeParserData.PhoneNumber.filter((p) => !isEmpty(p.OriginalNumber)).map(
          (p) => `${p.ISDCode}${p.OriginalNumber.replace(/-/g, '').replace(/-/g, '')}`,
        );
        const isCandidateExist = await this.candidate.findOne({
          $or: [
            {
              emailAddresses: { $in: parsedEmailAddress },
            },
            {
              'contactNumbers.value': { $in: parsedContactNumbers },
            },
          ],
        });

        // console.log('isCandidateExist', isCandidateExist);

        // if empty then create
        if (isEmpty(isCandidateExist)) {
          console.log('Candidate is empty then create now');
          this.candidateBulkUpload
            .updateOne(
              {
                _id: bulkUploadId,
                files: {
                  $elemMatch: {
                    id: fileId,
                  },
                },
              },
              {
                $set: {
                  'files.$.value': parsedResume,
                  'files.$.extractionStatus': 'success',
                },
              },
            )
            .then();

          if (candidateBulkUpload.saveAutomatically) {
            this.candidateService
              .create(
                {
                  firstName: startCase(parsedResume.ResumeParserData.Name.FirstName.toLowerCase()),
                  middleName: startCase(parsedResume.ResumeParserData.Name.MiddleName.toLowerCase()),
                  lastName: startCase(parsedResume.ResumeParserData.Name.LastName.toLowerCase()),
                  contactNumbers: parsedResume.ResumeParserData.PhoneNumber.filter((p) => !isEmpty(p.OriginalNumber.trim())).map((p) => {
                    const number = `${p.ISDCode}${p.OriginalNumber}`;
                    return {
                      value: number.replace(/[\s-]/g, ''),
                      type: p.Type.toLocaleLowerCase(),
                    };
                  }),
                  emailAddresses: parsedResume.ResumeParserData.Email.filter((e) => !isEmpty(e.EmailAddress.trim())).map((e) =>
                    e.EmailAddress.toLowerCase(),
                  ),
                  websites: parsedResume.ResumeParserData.WebSite.map((w) => {
                    return {
                      value: w.Url,
                      type: w.Type.toLocaleLowerCase(),
                    };
                  }),
                  jobPosition: parsedResume.ResumeParserData.JobProfile,
                  careerObjective: parsedResume.ResumeParserData.Objectives,
                  workExperience: parsedResume.ResumeParserData.SegregatedExperience.map((w) => {
                    return {
                      position: w.JobProfile.Title,
                      company: w.Employer.EmployerName,
                      location: {
                        address: null,
                        city: w.Location.City,
                        country: w.Location.Country,
                        zipCode: null,
                      },
                      startDate: w.StartDate,
                      endDate: w.EndDate,
                      description: w.JobDescription.split('\n'),
                      websites: [],
                      skills: [],
                    };
                  }),
                  educations: parsedResume.ResumeParserData.SegregatedQualification.map((e) => {
                    return {
                      institution: e.Institution.Name,
                      degree: e.Degree.DegreeName,
                      location: {
                        address: null,
                        city: e.Institution.Location.City || null,
                        country: e.Institution.Location.Country || null,
                        zipCode: null,
                      },
                      websites: [],
                      startDate: e.EndDate,
                      endDate: e.EndDate,
                    };
                  }),
                },
                tokenData,
              )
              .then((createdCandidateResponse) => {
                console.log('createdCandidateResponse', createdCandidateResponse);
                if (createdCandidateResponse.success) {
                  this.candidateBulkUpload
                    .updateOne(
                      {
                        _id: bulkUploadId,
                        files: {
                          $elemMatch: {
                            id: fileId,
                          },
                        },
                      },
                      {
                        $set: {
                          'files.$.candidateId': createdCandidateResponse.data._id,
                        },
                      },
                    )
                    .then();
                } else {
                  this.candidateBulkUpload
                    .updateOne(
                      {
                        _id: bulkUploadId,
                        files: {
                          $elemMatch: {
                            id: fileId,
                          },
                        },
                      },
                      {
                        $set: {
                          'files.$.candidateId': isCandidateExist._id,
                          'files.$.extractionStatusMessage': createdCandidateResponse.message,
                        },
                      },
                    )
                    .then();
                }
              });
          }

          // if (candidateBulkUpload.notifyAfter && candidateBulkUpload.saveAutomatically) {
          // }
        } else {
          console.log('Candidate is already exist');
          this.candidateBulkUpload
            .updateOne(
              {
                _id: bulkUploadId,
                files: {
                  $elemMatch: {
                    id: fileId,
                  },
                },
              },
              {
                $set: {
                  'files.$.extractionStatus': 'failed',
                  'files.$.extractionStatusMessage': 'Email address or contact numbers already exists',
                  'files.$.value': parsedResume,
                  'files.$.candidateId': isCandidateExist._id,
                },
              },
            )
            .then();
        }
      } else {
        this.candidateBulkUpload
          .updateOne(
            {
              _id: bulkUploadId,
              files: {
                $elemMatch: {
                  id: fileId,
                },
              },
            },
            {
              $set: {
                'files.$.extractionStatus': 'failed',
                'files.$.extractionStatusMessage': 'Unable to parse the resume',
              },
            },
          )
          .then();
      }
    } catch (error) {
      this.candidateBulkUpload
        .updateOne(
          {
            _id: bulkUploadId,
            files: {
              $elemMatch: {
                id: fileId,
              },
            },
          },
          {
            $set: {
              'files.$.extractionStatus': 'failed',
              'files.$.extractionStatusMessage': error,
            },
          },
        )
        .then();
    }
  }

  // public async extractInformation(uploadedBulkId: string, fileId: string, fileUrl: string): Promise<void> {
  //   try {
  //     // const url = `https://hrclap.s3.amazonaws.com/dev/d4a4baa6-493d-499f-b2b7-fa9c8a978a41/e66a2f46-71a0-4b18-b24d-5b03d6043e5b/47d8c99a-a20a-455b-8bc4-485e63e43f5a/uploaded-cv/92bfe719-88d1-43cd-8094-dd1963ca4814.docx`;
  //     // const url = `https://hrclap.s3.amazonaws.com/dev/d4a4baa6-493d-499f-b2b7-fa9c8a978a41/e66a2f46-71a0-4b18-b24d-5b03d6043e5b/47d8c99a-a20a-455b-8bc4-485e63e43f5a/uploaded-cv/e0cba757-e93d-4f11-84e8-a070cd34fe13.pdf`;
  //     // const url = `https://hrclap.s3.amazonaws.com/dev/d4a4baa6-493d-499f-b2b7-fa9c8a978a41/e66a2f46-71a0-4b18-b24d-5b03d6043e5b/47d8c99a-a20a-455b-8bc4-485e63e43f5a/uploaded-cv/fa8da5ef-f03b-4f5e-bf1a-d98f147856ff.txt`;
  //     const extractedTextInFile = await this.extractedTextInFile(fileUrl);
  //     const candidateInfo = await this.extractedCandidateInfoInText(extractedTextInFile);

  //     if (!isEmpty(candidateInfo)) {
  //       await this.candidateBulkUpload.updateOne(
  //         {
  //           _id: uploadedBulkId,
  //           files: {
  //             $elemMatch: {
  //               id: fileId,
  //             },
  //           },
  //         },
  //         {
  //           $set: {
  //             'files.$.value': candidateInfo,
  //             'files.$.extractionStatus': 'success',
  //           },
  //         },
  //       );
  //     } else {
  //       await this.candidateBulkUpload.updateOne(
  //         {
  //           _id: uploadedBulkId,
  //           files: {
  //             $elemMatch: {
  //               id: fileId,
  //             },
  //           },
  //         },
  //         {
  //           $set: {
  //             'files.$.extractionStatus': 'failed',
  //           },
  //         },
  //       );
  //     }
  //   } catch (error) {
  //     await this.candidateBulkUpload.updateOne(
  //       {
  //         _id: uploadedBulkId,
  //         files: {
  //           $elemMatch: {
  //             id: fileId,
  //           },
  //         },
  //       },
  //       {
  //         $set: {
  //           'files.$.extractionStatus': 'failed',
  //           'files.$.extractionStatusMessage': error,
  //         },
  //       },
  //     );
  //   }
  // }

  // private async extractedTextInFile(fileUrl: string): Promise<string> {
  //   try {
  //     const bufferResponse = await DownloadFileFromURL(fileUrl);
  //     const bufferFileType = await fromBuffer(bufferResponse);

  //     let fromBufferWithMimeData = null;

  //     switch (bufferFileType?.ext) {
  //       case 'docx':
  //         fromBufferWithMimeData = await new Promise((resolve, reject) => {
  //           fromBufferWithMime(bufferFileType.mime, bufferResponse, (error, text) => {
  //             if (error) resolve(null);
  //             resolve(text);
  //           });
  //         });
  //         break;
  //       case 'pdf':
  //         fromBufferWithMimeData = await pdfParse(bufferResponse).then((r) => r?.text || null);
  //         break;
  //       default:
  //         fromBufferWithMimeData = bufferResponse.toString() || null;
  //         break;
  //     }

  //     return fromBufferWithMimeData;
  //   } catch (error) {
  //     return null;
  //   }
  // }

  // private async extractedCandidateInfoInText(text: string): Promise<any> {
  //   try {
  //     const configuration = new Configuration({
  //       apiKey: process.env.OPEN_AI_KEY,
  //     });
  //     const openAI = new OpenAIApi(configuration);

  //     const candidateInfoObjectType = fs
  //       .readFileSync('apps/hrclap/common/interfaces/src/candidate-extractor.interface.ts', { encoding: 'utf8' })
  //       .replace(/\n/g, '');

  //     const promptQuery =
  //       `Can you extract the "Resume Data" text into JSON format using this "Object Types"` +
  //       `\n\n"Object Types"\n${candidateInfoObjectType}` +
  //       `\n\n\n\n"Resume Data"\n${text}`
  //         .split('\n')
  //         .map((t) => t.trim()) // trim all lines
  //         .filter((t) => !isEmpty(t))
  //         .join('\n');

  //     console.log('promptQuery >>>>>>>>>> ', promptQuery);

  //     const openAIResponse = await openAI.createCompletion({
  //       model: 'text-davinci-003',
  //       prompt: promptQuery,
  //       temperature: 0.9,
  //       top_p: 1,
  //       max_tokens: 2000,
  //       frequency_penalty: 0,
  //       presence_penalty: 0.6,
  //       stop: [' Human:', ' AI:'],
  //     });

  //     console.log('openAIResponse.data.choices >>>>>>>>> ', openAIResponse?.data?.choices);

  //     if (openAIResponse?.data?.choices?.length > 0) {
  //       const choice = openAIResponse.data.choices[0].text;
  //       const jsonStartIndex = choice.indexOf('{');
  //       const jsonEndIndex = choice.lastIndexOf('}');
  //       const jsonString = choice.slice(jsonStartIndex, jsonEndIndex + 1);
  //       // console.log('slice >>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>> ', JSON.stringify(jsonString));
  //       // console.log('slice but parse ', fmt2json(jsonString));
  //       const parseJSONData = fmt2json(jsonString); //JSON.parse(jsonString);

  //       const objectPath = FindObjectPath(parseJSONData, 'firstName');

  //       const extractedJSONData =
  //         objectPath.length > 0
  //           ? objectPath.reduce((pv, cv) => {
  //               if (pv) {
  //                 return pv[cv];
  //               }
  //               return parseJSONData[cv];
  //             }, null)
  //           : parseJSONData;

  //       return extractedJSONData;
  //     }
  //     throw new Error(JSON.stringify(openAIResponse));
  //   } catch (error) {
  //     console.log('extraction error here >>>>>>>>>>>>', error, error?.response, error?.response?.data);
  //     throw new Error(error);
  //   }
  // }
}

const FileExtensions = [
  { type: 'application/pdf', extension: '.pdf' },
  { type: 'text/plain', extension: '.txt' },
  { type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', extension: '.docx' },
];

const FindObjectPath = (obj, prop) => {
  let path = [];
  const search = (obj, prop) => {
    for (let key in obj) {
      if (key === prop) {
        return true;
      } else if (typeof obj[key] === 'object') {
        const found = search(obj[key], prop);
        if (found) {
          path.unshift(key);
          return true;
        }
      }
    }
    return false;
  };
  search(obj, prop);
  return path;
};
