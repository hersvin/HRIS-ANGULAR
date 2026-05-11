export enum ActionStatus {
  INTERNAL_SERVER_ERROR = 'internal-server-error',
  REQUEST_DENIED = 'request-denied',
  NOT_FOUND = 'not-found',
  UNPROCESSABLE_DATA = 'unprocessable-data',

  DATA_CREATED = 'data-created',
  DATA_UPDATED = 'data-updated',
  DATA_DELETED = 'data-deleted',
  DATA_MODIFIED = 'data-modified',

  AUTHENTICATED = 'authenticated',
  DATA_EXISTS = 'data-exists',
  ALREADY_EXISTS = 'already-exists',
  PENDING_VERIFICATION = 'pending-verification',
  VERIFIED = 'verified',
  NOT_VERIFIED = 'not-verified',
}
