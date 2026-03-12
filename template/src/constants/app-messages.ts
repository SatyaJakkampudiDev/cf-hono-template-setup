export const APP_MESSAGES = {
  FETCHED: 'Data fetched successfully.',
  CREATED: 'Resource created successfully.',
  UPDATED: 'Resource updated successfully.',
  DELETED: 'Resource deleted successfully.',
  INTERNAL_ERROR: 'An unexpected error occurred. Please try again later.',
  VALIDATION_ERROR: 'Please check your input and ensure all required fields are filled correctly.',
  NOT_FOUND: 'The requested resource was not found.',
  UNAUTHORIZED: 'You are not authorized to perform this action.',
  FORBIDDEN: 'Access to this resource is forbidden.',
  CONFLICT: 'A conflict occurred with an existing resource.',
  TOO_MANY_REQUESTS: 'Too many requests. Please slow down.',
  TIMEOUT: 'The request timed out. Please try again.',
} as const
