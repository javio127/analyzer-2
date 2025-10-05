import { NextRequest, NextResponse } from 'next/server';
import { getVectorStoreStatus } from '@/lib/vectorStore';
import { validateEnvironmentWithZod, validateVectorStoreStatus } from '@/lib/zodValidation';

export async function GET(request: NextRequest) {
  console.log('📊 [STATUS] Checking vector store status...');
  
  try {
    // Validate environment first using Zod
    console.log('🔍 [STATUS] Validating environment with Zod...');
    const envValidation = validateEnvironmentWithZod();
    if (!envValidation.isValid) {
      console.log('❌ [STATUS] Environment validation failed:', envValidation.errors);
      return NextResponse.json(
        { 
          error: 'Environment validation failed',
          details: envValidation.errors,
          warnings: envValidation.warnings,
          connected: false 
        }, 
        { status: 500 }
      );
    }
    console.log('✅ [STATUS] Environment validation passed');

    const status = await getVectorStoreStatus();
    
    if (status.error) {
      console.log('❌ [STATUS] Vector store error:', status.error);
      return NextResponse.json(
        { 
          error: status.error,
          connected: false 
        }, 
        { status: 500 }
      );
    }

    console.log('✅ [STATUS] Vector store status retrieved:', {
      connected: true,
      totalFiles: status.totalFiles,
      readyFiles: status.readyFiles,
      vectorStoreId: status.vectorStore?.id
    });

    return NextResponse.json({
      connected: true,
      vectorStore: status.vectorStore,
      files: status.files,
      totalFiles: status.totalFiles,
      readyFiles: status.readyFiles
    });

  } catch (error) {
    console.error('❌ [STATUS] Vector store status check failed:', error);
    console.error('❌ [STATUS] Error details:', {
      message: error.message,
      stack: error.stack,
      name: error.name
    });
    return NextResponse.json(
      { 
        error: 'Failed to check vector store status',
        connected: false 
      }, 
      { status: 500 }
    );
  }
}
