// Validation utilities for the PDF Chat Analyzer
export interface ValidationResult {
  isValid: boolean;
  errors: string[];
  warnings: string[];
}

export interface FileValidationResult extends ValidationResult {
  fileInfo?: {
    name: string;
    type: string;
    size: number;
    sizeFormatted: string;
  };
}

export interface EnvironmentValidationResult extends ValidationResult {
  envVars?: {
    openaiApiKey: boolean;
    vectorStoreId: boolean;
  };
}

// File validation
export function validateFile(file: File): FileValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];
  
  console.log('🔍 [VALIDATION] Validating file:', {
    name: file.name,
    type: file.type,
    size: file.size
  });

  // Check if file exists
  if (!file) {
    errors.push('No file provided');
    return { isValid: false, errors, warnings };
  }

  // Check file type
  if (file.type !== 'application/pdf') {
    errors.push(`Invalid file type: ${file.type}. Only PDF files are allowed.`);
  }

  // Check file size (max 50MB)
  const maxSize = 50 * 1024 * 1024; // 50MB in bytes
  if (file.size > maxSize) {
    errors.push(`File too large: ${(file.size / 1024 / 1024).toFixed(2)}MB. Maximum size is 50MB.`);
  }

  // Check for empty file
  if (file.size === 0) {
    errors.push('File is empty');
  }

  // Check file name
  if (!file.name || file.name.trim() === '') {
    errors.push('File name is required');
  }

  // Check for suspicious file names
  const suspiciousPatterns = /[<>:"/\\|?*]/;
  if (suspiciousPatterns.test(file.name)) {
    warnings.push('File name contains special characters that may cause issues');
  }

  // Check file extension
  if (!file.name.toLowerCase().endsWith('.pdf')) {
    warnings.push('File does not have .pdf extension');
  }

  const isValid = errors.length === 0;
  
  console.log(`${isValid ? '✅' : '❌'} [VALIDATION] File validation result:`, {
    isValid,
    errors: errors.length,
    warnings: warnings.length
  });

  return {
    isValid,
    errors,
    warnings,
    fileInfo: {
      name: file.name,
      type: file.type,
      size: file.size,
      sizeFormatted: `${(file.size / 1024 / 1024).toFixed(2)} MB`
    }
  };
}

// Environment validation
export function validateEnvironment(): EnvironmentValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];
  
  console.log('🔍 [VALIDATION] Validating environment variables...');

  // Check OpenAI API Key
  const openaiApiKey = process.env.OPENAI_API_KEY;
  if (!openaiApiKey) {
    errors.push('OPENAI_API_KEY is not set');
  } else if (!openaiApiKey.startsWith('sk-')) {
    errors.push('OPENAI_API_KEY appears to be invalid (should start with "sk-")');
  } else if (openaiApiKey.length < 20) {
    warnings.push('OPENAI_API_KEY seems too short');
  }

  // Check Vector Store ID
  const vectorStoreId = process.env.OPENAI_VECTOR_STORE_ID;
  if (!vectorStoreId) {
    errors.push('OPENAI_VECTOR_STORE_ID is not set');
  } else if (!vectorStoreId.startsWith('vs_')) {
    errors.push('OPENAI_VECTOR_STORE_ID appears to be invalid (should start with "vs_")');
  } else if (vectorStoreId.length < 10) {
    warnings.push('OPENAI_VECTOR_STORE_ID seems too short');
  }

  const isValid = errors.length === 0;
  
  console.log(`${isValid ? '✅' : '❌'} [VALIDATION] Environment validation result:`, {
    isValid,
    errors: errors.length,
    warnings: warnings.length
  });

  return {
    isValid,
    errors,
    warnings,
    envVars: {
      openaiApiKey: !!openaiApiKey,
      vectorStoreId: !!vectorStoreId
    }
  };
}

// Message validation
export function validateMessage(message: string): ValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];
  
  console.log('🔍 [VALIDATION] Validating message:', {
    length: message?.length,
    trimmed: message?.trim().length
  });

  // Check if message exists
  if (!message) {
    errors.push('Message is required');
    return { isValid: false, errors, warnings };
  }

  // Check message length
  const trimmedMessage = message.trim();
  if (trimmedMessage.length === 0) {
    errors.push('Message cannot be empty');
  } else if (trimmedMessage.length < 2) {
    errors.push('Message too short (minimum 2 characters)');
  } else if (trimmedMessage.length > 4000) {
    errors.push('Message too long (maximum 4000 characters)');
  }

  // Check for suspicious content
  const suspiciousPatterns = [
    /<script/i,
    /javascript:/i,
    /data:text\/html/i,
    /vbscript:/i
  ];
  
  for (const pattern of suspiciousPatterns) {
    if (pattern.test(message)) {
      errors.push('Message contains potentially malicious content');
      break;
    }
  }

  // Check for excessive repetition
  const words = trimmedMessage.split(/\s+/);
  const wordCounts = new Map();
  for (const word of words) {
    wordCounts.set(word, (wordCounts.get(word) || 0) + 1);
  }
  
  for (const [word, count] of wordCounts) {
    if (count > words.length * 0.3) {
      warnings.push('Message contains excessive repetition');
      break;
    }
  }

  const isValid = errors.length === 0;
  
  console.log(`${isValid ? '✅' : '❌'} [VALIDATION] Message validation result:`, {
    isValid,
    errors: errors.length,
    warnings: warnings.length
  });

  return { isValid, errors, warnings };
}

// Vector Store validation
export function validateVectorStoreId(vectorStoreId: string): ValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];
  
  console.log('🔍 [VALIDATION] Validating vector store ID:', vectorStoreId);

  if (!vectorStoreId) {
    errors.push('Vector store ID is required');
  } else {
    if (!vectorStoreId.startsWith('vs_')) {
      errors.push('Vector store ID must start with "vs_"');
    }
    
    if (vectorStoreId.length < 10) {
      warnings.push('Vector store ID seems too short');
    }
    
    if (vectorStoreId.length > 100) {
      warnings.push('Vector store ID seems too long');
    }
    
    // Check for valid characters (alphanumeric, underscore, hyphen)
    if (!/^vs_[a-zA-Z0-9_-]+$/.test(vectorStoreId)) {
      errors.push('Vector store ID contains invalid characters');
    }
  }

  const isValid = errors.length === 0;
  
  console.log(`${isValid ? '✅' : '❌'} [VALIDATION] Vector store ID validation result:`, {
    isValid,
    errors: errors.length,
    warnings: warnings.length
  });

  return { isValid, errors, warnings };
}

// API Response validation
export function validateApiResponse(response: any, expectedFields: string[]): ValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];
  
  console.log('🔍 [VALIDATION] Validating API response...');

  if (!response) {
    errors.push('Response is null or undefined');
    return { isValid: false, errors, warnings };
  }

  if (typeof response !== 'object') {
    errors.push('Response is not an object');
    return { isValid: false, errors, warnings };
  }

  // Check for required fields
  for (const field of expectedFields) {
    if (!(field in response)) {
      errors.push(`Missing required field: ${field}`);
    }
  }

  // Check for unexpected fields
  const responseKeys = Object.keys(response);
  const unexpectedFields = responseKeys.filter(key => !expectedFields.includes(key));
  if (unexpectedFields.length > 0) {
    warnings.push(`Unexpected fields found: ${unexpectedFields.join(', ')}`);
  }

  const isValid = errors.length === 0;
  
  console.log(`${isValid ? '✅' : '❌'} [VALIDATION] API response validation result:`, {
    isValid,
    errors: errors.length,
    warnings: warnings.length
  });

  return { isValid, errors, warnings };
}

// Comprehensive validation for the entire application
export function validateApplication(): ValidationResult {
  console.log('🔍 [VALIDATION] Running comprehensive application validation...');
  
  const envValidation = validateEnvironment();
  const errors = [...envValidation.errors];
  const warnings = [...envValidation.warnings];

  // Additional application-specific validations
  if (envValidation.isValid) {
    const vectorStoreValidation = validateVectorStoreId(process.env.OPENAI_VECTOR_STORE_ID!);
    errors.push(...vectorStoreValidation.errors);
    warnings.push(...vectorStoreValidation.warnings);
  }

  const isValid = errors.length === 0;
  
  console.log(`${isValid ? '✅' : '❌'} [VALIDATION] Application validation complete:`, {
    isValid,
    errors: errors.length,
    warnings: warnings.length
  });

  return { isValid, errors, warnings };
}
