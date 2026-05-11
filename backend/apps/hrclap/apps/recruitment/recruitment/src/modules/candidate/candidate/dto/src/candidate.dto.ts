import * as Joi from 'joi';
import { JoiSchema } from 'nestjs-joi';
import { ApiProperty } from '@nestjs/swagger';
import { JOI_MESSAGES } from 'apps/hrclap/common/constants';
import {
  IGenericTitleDescription,
  IRecruitmentCandidateDataEducation,
  IRecruitmentCandidateDataWorkExperience,
  IGenericTypeValue,
} from 'apps/hrclap/common/interfaces';

export class CreateCandidateDTO {
  /* Personal Info */
  @JoiSchema(Joi.string().required().label('First Name').messages(JOI_MESSAGES))
  @ApiProperty({ example: 'John' })
  public readonly firstName: string;

  @JoiSchema(Joi.string().optional().label('Middle Name').messages(JOI_MESSAGES))
  @ApiProperty({ example: 'De' })
  public readonly middleName: string;

  @JoiSchema(Joi.string().required().label('Last Name').messages(JOI_MESSAGES))
  @ApiProperty({ example: 'Doe' })
  public readonly lastName: string;

  // @JoiSchema(Joi.string().optional().label('Birth Date').messages(JOI_MESSAGES))
  // @ApiProperty({ example: '01/01/2010' })
  // public readonly birthDate: string;

  // @JoiSchema(Joi.string().optional().label('Address').messages(JOI_MESSAGES))
  // @ApiProperty({ example: 'Manila City' })
  // public readonly address: string;

  // @JoiSchema(Joi.string().optional().label('Gender').messages(JOI_MESSAGES))
  // @ApiProperty({ example: 'male' })
  // public readonly gender: string;

  @JoiSchema(Joi.array().items(Joi.string()).required().label('Contact Numbers').messages(JOI_MESSAGES))
  @ApiProperty({ example: [{ value: '1234567890', type: 'mobile' }] })
  public readonly contactNumbers: Array<IGenericTypeValue>;

  @JoiSchema(Joi.array().items(Joi.string()).required().label('Email Addresses').messages(JOI_MESSAGES))
  @ApiProperty({ example: ['johndoe@email.com'] })
  public readonly emailAddresses: Array<string>;

  @JoiSchema(Joi.array().items(Joi.object()).optional().label('Website').messages(JOI_MESSAGES))
  @ApiProperty({
    example: [
      {
        value: 'https://facebook.com/username',
        type: 'facebook',
      },
    ],
  })
  public readonly websites: Array<IGenericTypeValue>;

  /* Professional info */
  @JoiSchema(Joi.string().optional().label('Job Position').messages(JOI_MESSAGES))
  @ApiProperty({ example: 'Fullstack Developer' })
  public readonly jobPosition: string;

  @JoiSchema(Joi.allow(null).optional().label('Career objective').messages(JOI_MESSAGES))
  @ApiProperty({ example: null })
  public readonly careerObjective: string;

  @JoiSchema(Joi.array().items(Joi.object()).optional().label('workExperience').messages(JOI_MESSAGES))
  @ApiProperty({
    example: [
      {
        jobPosition: 'Counseling Supervisor',
        company: 'The Wesley Center',
        address: 'Little Rock, Arkansas',
        startDate: '1999',
        endDate: '2002',
        description: [
          'Determined work placement for 150 special needs adult clients.',
          'Maintained client databases and records.',
          'Coordinated client contact with local health care professionals on a monthly basis.',
          'Managed 25 volunteer workers.',
        ],
        url: '',
        toolsAndTechStack: [],
      },
    ],
  })
  public readonly workExperience: Array<IRecruitmentCandidateDataWorkExperience>;

  @JoiSchema(Joi.array().items(Joi.object()).optional().label('Educations').messages(JOI_MESSAGES))
  @ApiProperty({
    example: [
      {
        school: 'University of Arkansas at Little Rock',
        degree: '',
        address: 'Little Rock, AR',
        url: '',
        startDate: '',
        endDate: '',
      },
    ],
  })
  public readonly educations: Array<IRecruitmentCandidateDataEducation>;

  // @JoiSchema(Joi.array().items(Joi.string()).optional().label('skills').messages(JOI_MESSAGES))
  // @ApiProperty({ example: [] })
  // public readonly skills: Array<string>;

  // // Additional Info
  // @JoiSchema(Joi.array().items(Joi.object()).optional().label('Gender').messages(JOI_MESSAGES))
  // @ApiProperty({
  //   example: [
  //     {
  //       title: 'Some text for title',
  //       description: 'Some text for description',
  //       startDate: '01/01/2010',
  //       endDate: '01/01/2010',
  //     },
  //   ],
  // })
  // public readonly projects: Array<IGenericTitleDescription>;

  // @JoiSchema(Joi.array().items(Joi.object()).optional().label('achievements').messages(JOI_MESSAGES))
  // @ApiProperty({ example: [] })
  // public readonly achievements: Array<IGenericTitleDescription>;

  // @JoiSchema(Joi.array().items(Joi.object()).optional().label('trainingAndCertifications').messages(JOI_MESSAGES))
  // @ApiProperty({
  //   example: [
  //     {
  //       title: 'Some text for title',
  //       description: 'Some text for description',
  //       startDate: '01/01/2010',
  //       endDate: '01/01/2010',
  //     },
  //   ],
  // })
  // public readonly trainingAndCertifications: Array<IGenericTitleDescription>;

  // @JoiSchema(Joi.array().items(Joi.object()).optional().label('Associations').messages(JOI_MESSAGES))
  // @ApiProperty({
  //   example: [
  //     {
  //       title: 'Some text for title',
  //       description: 'Some text for description',
  //       startDate: '01/01/2010',
  //       endDate: '01/01/2010',
  //     },
  //   ],
  // })
  // public readonly associations: Array<IGenericTitleDescription>;

  // @JoiSchema(Joi.array().items(Joi.object()).optional().label('Soft Skills').messages(JOI_MESSAGES))
  // @ApiProperty({
  //   example: [
  //     {
  //       title: 'Some text for title',
  //       description: 'Some text for description',
  //       startDate: '01/01/2010',
  //       endDate: '01/01/2010',
  //     },
  //   ],
  // })
  // public readonly softSkills: Array<IGenericTitleDescription>;

  // @JoiSchema(Joi.array().items(Joi.object()).optional().label('hardSkills').messages(JOI_MESSAGES))
  // @ApiProperty({
  //   example: [
  //     {
  //       title: 'Some text for title',
  //       description: 'Some text for description',
  //       startDate: '01/01/2010',
  //       endDate: '01/01/2010',
  //     },
  //   ],
  // })
  // public readonly hardSkills: Array<IGenericTitleDescription>;

  // @JoiSchema(Joi.array().items(Joi.string()).optional().label('languages').messages(JOI_MESSAGES))
  // @ApiProperty({ example: ['Filipino'] })
  // public readonly languages: Array<string>;
}
