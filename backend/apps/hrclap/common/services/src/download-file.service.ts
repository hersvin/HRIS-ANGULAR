import * as fetch from 'node-fetch';

export const DownloadFileFromURL = async (downloadUrl: string): Promise<Buffer> => {
  return fetch(downloadUrl)
    .then((response) => {
      if (response.ok) {
        return response;
      }
      return Promise.reject(new Error(`Failed to fetch ${response.url}: ${response.status} ${response.statusText}`));
    })
    .then((response: any) => response.buffer());
};
