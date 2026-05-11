import { TContactType, TVerificationPurpose } from '../../types';

export interface IAuthToken {
  payload: IAuthTokenPayload;
  device: IAuthTokenDevice;
  interval: IAuthTokenInterval;
}

export interface IAuthTokenPayload {
  organizationId: string;
  workspaceId: string;
  workspaceSpaceId: string;
  accountId: string;
}

export interface IAuthTokenDevice {
  source: string;
}

export interface IAuthTokenInterval {
  expireAt: string;
}

// export interface IAuthToken {
//   expiration: string; // date expired
//   requestHeaders: Headers; // use for identifying if the device used in not a bot
//   data: IAuthTokenData; // any data like user
// }
// export interface IAuthTokenData {
//   accountId: string;
//   organizationId?: string;
//   workspaceId?: string;
//   spaceId?: string;
// }

/* Verification token data */
export interface ITokenVerificationData {
  code: string;
  type: TContactType;
  purpose: TVerificationPurpose;
  accountId: string;
  value: string;
  fullName: string;
}
