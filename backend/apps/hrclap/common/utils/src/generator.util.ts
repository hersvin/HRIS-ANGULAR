import * as bcryptjs from 'bcryptjs';
import { BCRYPT_ROUND } from '../../constants';
import { IAuthToken, IAuthTokenPayload, ITokenVerificationData } from '../../interfaces';
import { NodeRSAEncryptService } from '../../services';
import * as moment from 'moment';

/**
 * @count eg: 6 = 9N3EKD
 * */
export const CODE_GENERATOR = (count: number): string => {
  const length = count;
  const chars = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  let result = '';
  for (let i = length; i > 0; --i) result += chars[Math.round(Math.random() * (chars.length - 1))];
  return result;
};

/**
 * Encrypt password
 * @password is the inputted password
 * */
export const PASSWORD_HASHER = async (password: string): Promise<string> => {
  const hashedPassword = await bcryptjs.hash(password, BCRYPT_ROUND);
  return hashedPassword;
};

/**
 * Compare password if matched
 * */
export const PASSWORD_MATCHED = async (password: string, comparePassword: string): Promise<boolean> => {
  return await bcryptjs.compare(password, comparePassword);
};

/**
 * Compose device session token data
 * */
export const DEVICE_SESSION_TOKEN_DATA = (data: IAuthToken): IAuthToken => {
  return data;
};

/**
 * Compose token data for verification
 * */
export const TOKEN_VERIFICATION_DATA = (data: ITokenVerificationData): ITokenVerificationData => {
  return data;
};

export const VERIFICATION_TOKEN_IS_MATCH_AND_VALID = (data: ITokenVerificationData, compareData: ITokenVerificationData): boolean => {
  if (data.accountId === compareData.accountId && data.code === compareData.code && data.type === compareData.type) {
    return true;
  }
  return false;
};

export const GENERATE_AUTHORIZATION_TOKEN = (data: { payload: IAuthTokenPayload; deviceSource: string }): string => {
  const expireAt = moment(new Date().toUTCString()).add({ days: 7 }).utc().toString();
  const tokenData: IAuthToken = {
    payload: {
      organizationId: data.payload.organizationId,
      workspaceId: data.payload.workspaceId,
      workspaceSpaceId: data.payload.workspaceSpaceId,
      accountId: data.payload.accountId,
    },
    device: {
      source: data.deviceSource,
    },
    interval: {
      expireAt: expireAt,
    },
  };
  return NodeRSAEncryptService(DEVICE_SESSION_TOKEN_DATA(tokenData));
};
