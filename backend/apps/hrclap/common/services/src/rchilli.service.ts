import * as fetch from 'node-fetch';
import { RChilli } from '../../interfaces';

export const RChilliParseResume = async (data: { url: string }): Promise<RChilli> => {
  return fetch(process.env.RCHILLI_PARSE_RESUME_API_URL, {
    method: 'POST',
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      ...data,
      userkey: process.env.RCHILLI_USER_KEY,
      version: process.env.RCHILLI_VERSION,
      subuserid: process.env.RCHILLI_SUB_USER_ID,
    }),
  }).then((response) => {
    if (response.ok) {
      return response.json();
    }
    return Promise.reject(new Error(`Failed to fetch ${response.url}: ${response.status} ${response.statusText}`));
  });
};

export const RChilliParseResumeBinary = async (data: { filedata: string; filename: string }): Promise<RChilli> => {
  return fetch(process.env.RCHILLI_PARSE_RESUME_BINARY_API_URL, {
    method: 'POST',
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      ...data,
      userkey: process.env.RCHILLI_USER_KEY,
      version: process.env.RCHILLI_VERSION,
      subuserid: process.env.RCHILLI_SUB_USER_ID,
    }),
  }).then((response) => {
    if (response.ok) {
      return response.json();
    }
    return Promise.reject(new Error(`Failed to fetch ${response.url}: ${response.status} ${response.statusText}`));
  });
};
