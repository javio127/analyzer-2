// Zod-based validation schemas for the PDF Chat Analyzer
import { z } from 'zod';

// File validation schema
export const FileSchema = z.object({
  name: z.string()
    .min(1, 'File name is required')
    .max(255, 'File name too long')
    .refine(
      (name) => !/[<>:"/\\|?*]/.test(name),
      'File name contains invalid characters'
    ),
  type: z.literal('application/pdf', {
    errorMap: () => ({ message: 'Only PDF files are allowed' })
  }),
  size: z.number()
    .min(1, 'File cannot be empty')
    .max(50 * 1024 * 1024, 'File too large (max 50MB)')
});

// Environment validation schema
export const EnvironmentSchema = z.object({
  OPENAI_API_KEY: z.string()
    .min(1, 'OPENAI_API_KEY is required')
    .startsWith('sk-', 'OPENAI_API_KEY must start with "sk-"')
    .min(20, 'OPENAI_API_KEY seems too short'),
  OPENAI_VECTOR_STORE_ID: z.string()
    .min(1, 'OPENAI_VECTOR_STORE_ID is required')
    .startsWith('vs_', 'OPENAI_VECTOR_STORE_ID must start with "vs_"')
    .min(10, 'OPENAI_VECTOR_STORE_ID seems too short')
    .regex(/^vs_[a-zA-Z0-9_-]+$/, 'OPENAI_VECTOR_STORE_ID contains invalid characters')
});

// Message validation schema
export const MessageSchema = z.object({
  content: z.string()
    .min(1, 'Message is required')
    .min(2, 'Message too short (minimum 2 characters)')
    .max(4000, 'Message too long (maximum 4000 characters)')
    .refine(
      (content) => !/<script|javascript:|data:text\/html|vbscript:/i.test(content),
      'Message contains potentially malicious content'
    )
    .refine(
      (content) => {
        const words = content.trim().split(/\s+/);
        const wordCounts = new Map();
        for (const word of words) {
          wordCounts.set(word, (wordCounts.get(word) || 0) + 1);
        }
        for (const [, count] of wordCounts) {
          if (count > words.length * 0.3) {
            return false;
          }
        }
        return true;
      },
      'Message contains excessive repetition'
    ),
  conversationId: z.string().optional()
});

// Vector Store ID validation schema
export const VectorStoreIdSchema = z.string()
  .min(1, 'Vector store ID is required')
  .startsWith('vs_', 'Vector store ID must start with "vs_"')
  .min(10, 'Vector store ID seems too short')
  .max(100, 'Vector store ID seems too long')
  .regex(/^vs_[a-zA-Z0-9_-]+$/, 'Vector store ID contains invalid characters');

// API Response validation schemas
export const UploadResponseSchema = z.object({
  success: z.boolean(),
  message: z.string(),
  fileName: z.string(),
  fileId: z.string(),
  vectorStoreId: z.string().optional(),
  processingStatus: z.string().optional()
});

export const ChatRequestSchema = z.object({
  message: z.string().min(1),
  conversationId: z.string().optional()
});

export const VectorStoreStatusSchema = z.object({
  connected: z.boolean(),
  vectorStore: z.object({
    id: z.string(),
    name: z.string(),
    status: z.string(),
    file_counts: z.object({
      in_progress: z.number(),
      completed: z.number(),
      failed: z.number(),
      cancelled: z.number(),
      total: z.number()
    }).optional(),
    created_at: z.number()
  }).optional(),
  files: z.array(z.object({
    id: z.string(),
    status: z.string(),
    created_at: z.number(),
    usage_bytes: z.number().optional()
  })).optional(),
  totalFiles: z.number().optional(),
  readyFiles: z.number().optional(),
  error: z.string().optional()
});

// File info schema for detailed validation
export const FileInfoSchema = z.object({
  name: z.string(),
  type: z.string(),
  size: z.number(),
  sizeFormatted: z.string()
});

// Validation result schemas
export const ValidationResultSchema = z.object({
  isValid: z.boolean(),
  errors: z.array(z.string()),
  warnings: z.array(z.string())
});

export const FileValidationResultSchema = ValidationResultSchema.extend({
  fileInfo: FileInfoSchema.optional()
});

export const EnvironmentValidationResultSchema = ValidationResultSchema.extend({
  envVars: z.object({
    openaiApiKey: z.boolean(),
    vectorStoreId: z.boolean()
  }).optional()
});

// Type exports for TypeScript
export type FileValidationInput = z.infer<typeof FileSchema>;
export type EnvironmentValidationInput = z.infer<typeof EnvironmentSchema>;
export type MessageValidationInput = z.infer<typeof MessageSchema>;
export type VectorStoreIdValidationInput = z.infer<typeof VectorStoreIdSchema>;
export type UploadResponse = z.infer<typeof UploadResponseSchema>;
export type ChatRequest = z.infer<typeof ChatRequestSchema>;
export type VectorStoreStatus = z.infer<typeof VectorStoreStatusSchema>;
export type FileInfo = z.infer<typeof FileInfoSchema>;
export type ValidationResult = z.infer<typeof ValidationResultSchema>;
export type FileValidationResult = z.infer<typeof FileValidationResultSchema>;
export type EnvironmentValidationResult = z.infer<typeof EnvironmentValidationResultSchema>;

// Enhanced validation functions using Zod
export function validateFileWithZod(file: File): FileValidationResult {
  console.log('🔍 [ZOD_VALIDATION] Validating file with Zod:', {
    name: file.name,
    type: file.type,
    size: file.size
  });

  try {
    const result = FileSchema.safeParse({
      name: file.name,
      type: file.type,
      size: file.size
    });

    if (result.success) {
      console.log('✅ [ZOD_VALIDATION] File validation passed');
      return {
        isValid: true,
        errors: [],
        warnings: [],
        fileInfo: {
          name: file.name,
          type: file.type,
          size: file.size,
          sizeFormatted: `${(file.size / 1024 / 1024).toFixed(2)} MB`
        }
      };
    } else {
      console.log('❌ [ZOD_VALIDATION] File validation failed:', result.error.issues);
      return {
        isValid: false,
        errors: result.error.issues.map(issue => issue.message),
        warnings: [],
        fileInfo: {
          name: file.name,
          type: file.type,
          size: file.size,
          sizeFormatted: `${(file.size / 1024 / 1024).toFixed(2)} MB`
        }
      };
    }
  } catch (error) {
    console.error('❌ [ZOD_VALIDATION] File validation error:', error);
    return {
      isValid: false,
      errors: ['File validation failed'],
      warnings: [],
      fileInfo: {
        name: file.name,
        type: file.type,
        size: file.size,
        sizeFormatted: `${(file.size / 1024 / 1024).toFixed(2)} MB`
      }
    };
  }
}

export function validateEnvironmentWithZod(): EnvironmentValidationResult {
  console.log('🔍 [ZOD_VALIDATION] Validating environment with Zod...');

  try {
    const result = EnvironmentSchema.safeParse({
      OPENAI_API_KEY: process.env.OPENAI_API_KEY,
      OPENAI_VECTOR_STORE_ID: process.env.OPENAI_VECTOR_STORE_ID
    });

    if (result.success) {
      console.log('✅ [ZOD_VALIDATION] Environment validation passed');
      return {
        isValid: true,
        errors: [],
        warnings: [],
        envVars: {
          openaiApiKey: true,
          vectorStoreId: true
        }
      };
    } else {
      console.log('❌ [ZOD_VALIDATION] Environment validation failed:', result.error.issues);
      return {
        isValid: false,
        errors: result.error.issues.map(issue => issue.message),
        warnings: [],
        envVars: {
          openaiApiKey: !!process.env.OPENAI_API_KEY,
          vectorStoreId: !!process.env.OPENAI_VECTOR_STORE_ID
        }
      };
    }
  } catch (error) {
    console.error('❌ [ZOD_VALIDATION] Environment validation error:', error);
    return {
      isValid: false,
      errors: ['Environment validation failed'],
      warnings: [],
      envVars: {
        openaiApiKey: !!process.env.OPENAI_API_KEY,
        vectorStoreId: !!process.env.OPENAI_VECTOR_STORE_ID
      }
    };
  }
}

export function validateMessageWithZod(message: string, conversationId?: string): ValidationResult {
  console.log('🔍 [ZOD_VALIDATION] Validating message with Zod:', {
    length: message?.length,
    conversationId: conversationId || 'none'
  });

  try {
    const result = MessageSchema.safeParse({
      content: message,
      conversationId
    });

    if (result.success) {
      console.log('✅ [ZOD_VALIDATION] Message validation passed');
      return {
        isValid: true,
        errors: [],
        warnings: []
      };
    } else {
      console.log('❌ [ZOD_VALIDATION] Message validation failed:', result.error.issues);
      return {
        isValid: false,
        errors: result.error.issues.map(issue => issue.message),
        warnings: []
      };
    }
  } catch (error) {
    console.error('❌ [ZOD_VALIDATION] Message validation error:', error);
    return {
      isValid: false,
      errors: ['Message validation failed'],
      warnings: []
    };
  }
}

export function validateVectorStoreIdWithZod(vectorStoreId: string): ValidationResult {
  console.log('🔍 [ZOD_VALIDATION] Validating vector store ID with Zod:', vectorStoreId);

  try {
    const result = VectorStoreIdSchema.safeParse(vectorStoreId);

    if (result.success) {
      console.log('✅ [ZOD_VALIDATION] Vector store ID validation passed');
      return {
        isValid: true,
        errors: [],
        warnings: []
      };
    } else {
      console.log('❌ [ZOD_VALIDATION] Vector store ID validation failed:', result.error.issues);
      return {
        isValid: false,
        errors: result.error.issues.map(issue => issue.message),
        warnings: []
      };
    }
  } catch (error) {
    console.error('❌ [ZOD_VALIDATION] Vector store ID validation error:', error);
    return {
      isValid: false,
      errors: ['Vector store ID validation failed'],
      warnings: []
    };
  }
}

// Comprehensive application validation using Zod
export function validateApplicationWithZod(): ValidationResult {
  console.log('🔍 [ZOD_VALIDATION] Running comprehensive application validation with Zod...');
  
  const envValidation = validateEnvironmentWithZod();
  const errors = [...envValidation.errors];
  const warnings = [...envValidation.warnings];

  // Additional application-specific validations
  if (envValidation.isValid) {
    const vectorStoreValidation = validateVectorStoreIdWithZod(process.env.OPENAI_VECTOR_STORE_ID!);
    errors.push(...vectorStoreValidation.errors);
    warnings.push(...vectorStoreValidation.warnings);
  }

  const isValid = errors.length === 0;
  
  console.log(`${isValid ? '✅' : '❌'} [ZOD_VALIDATION] Application validation complete:`, {
    isValid,
    errors: errors.length,
    warnings: warnings.length
  });

  return { isValid, errors, warnings };
}

// API response validation helpers
export function validateUploadResponse(data: any): UploadResponse | null {
  try {
    return UploadResponseSchema.parse(data);
  } catch (error) {
    console.error('❌ [ZOD_VALIDATION] Upload response validation failed:', error);
    return null;
  }
}

export function validateChatRequest(data: any): ChatRequest | null {
  try {
    return ChatRequestSchema.parse(data);
  } catch (error) {
    console.error('❌ [ZOD_VALIDATION] Chat request validation failed:', error);
    return null;
  }
}

export function validateVectorStoreStatus(data: any): VectorStoreStatus | null {
  try {
    return VectorStoreStatusSchema.parse(data);
  } catch (error) {
    console.error('❌ [ZOD_VALIDATION] Vector store status validation failed:', error);
    return null;
  }
}
