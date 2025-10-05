// Logging configuration for development
export const LOG_LEVELS = {
  ERROR: '❌',
  WARNING: '⚠️',
  INFO: 'ℹ️',
  SUCCESS: '✅',
  DEBUG: '🐛'
} as const;

export const LOG_CATEGORIES = {
  UPLOAD: '[UPLOAD]',
  CHAT: '[CHAT]',
  STATUS: '[STATUS]',
  VECTOR_STORE: '[VECTOR_STORE]',
  FRONTEND: '[FRONTEND]'
} as const;

// Helper function to create consistent log messages
export function createLogMessage(category: string, level: string, message: string, data?: any) {
  const timestamp = new Date().toISOString();
  const logMessage = `${level} ${category} ${message}`;
  
  if (data) {
    console.log(logMessage, data);
  } else {
    console.log(logMessage);
  }
}

// Development logging helpers
export const devLog = {
  upload: (message: string, data?: any) => createLogMessage(LOG_CATEGORIES.UPLOAD, LOG_LEVELS.INFO, message, data),
  chat: (message: string, data?: any) => createLogMessage(LOG_CATEGORIES.CHAT, LOG_LEVELS.INFO, message, data),
  status: (message: string, data?: any) => createLogMessage(LOG_CATEGORIES.STATUS, LOG_LEVELS.INFO, message, data),
  vectorStore: (message: string, data?: any) => createLogMessage(LOG_CATEGORIES.VECTOR_STORE, LOG_LEVELS.INFO, message, data),
  frontend: (message: string, data?: any) => createLogMessage(LOG_CATEGORIES.FRONTEND, LOG_LEVELS.INFO, message, data),
  
  error: (category: string, message: string, error?: any) => createLogMessage(category, LOG_LEVELS.ERROR, message, error),
  success: (category: string, message: string, data?: any) => createLogMessage(category, LOG_LEVELS.SUCCESS, message, data),
  warning: (category: string, message: string, data?: any) => createLogMessage(category, LOG_LEVELS.WARNING, message, data),
};
