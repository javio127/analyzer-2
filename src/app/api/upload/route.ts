import { NextRequest, NextResponse } from 'next/server';
import OpenAI from 'openai';
import { writeFile, mkdir } from 'fs/promises';
import { join } from 'path';
import { existsSync } from 'fs';
import { validateFileWithZod, validateEnvironmentWithZod, validateUploadResponse } from '@/lib/zodValidation';

const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export async function POST(request: NextRequest) {
  console.log('🚀 [UPLOAD] Starting PDF upload process...');
  
  try {
    // Validate environment first using Zod
    console.log('🔍 [UPLOAD] Validating environment with Zod...');
    const envValidation = validateEnvironmentWithZod();
    if (!envValidation.isValid) {
      console.log('❌ [UPLOAD] Environment validation failed:', envValidation.errors);
      return NextResponse.json({ 
        error: 'Environment validation failed', 
        details: envValidation.errors,
        warnings: envValidation.warnings
      }, { status: 500 });
    }
    console.log('✅ [UPLOAD] Environment validation passed');

    const formData = await request.formData();
    const file = formData.get('file') as File;
    
    console.log('📁 [UPLOAD] File received:', {
      name: file?.name,
      type: file?.type,
      size: file?.size ? `${(file.size / 1024 / 1024).toFixed(2)} MB` : 'unknown'
    });
    
    // Comprehensive file validation using Zod
    console.log('🔍 [UPLOAD] Running file validation with Zod...');
    const fileValidation = validateFileWithZod(file);
    if (!fileValidation.isValid) {
      console.log('❌ [UPLOAD] File validation failed:', fileValidation.errors);
      return NextResponse.json({ 
        error: 'File validation failed', 
        details: fileValidation.errors,
        warnings: fileValidation.warnings,
        fileInfo: fileValidation.fileInfo
      }, { status: 400 });
    }
    
    console.log('✅ [UPLOAD] File validation passed');
    if (fileValidation.warnings.length > 0) {
      console.log('⚠️ [UPLOAD] File validation warnings:', fileValidation.warnings);
    }

    // Create uploads directory if it doesn't exist
    const uploadsDir = join(process.cwd(), 'uploads');
    if (!existsSync(uploadsDir)) {
      console.log('📂 [UPLOAD] Creating uploads directory:', uploadsDir);
      await mkdir(uploadsDir, { recursive: true });
    }

    // Save file temporarily
    console.log('💾 [UPLOAD] Processing file buffer...');
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    const fileName = `${Date.now()}-${file.name}`;
    const filePath = join(uploadsDir, fileName);
    
    console.log('💾 [UPLOAD] Saving file locally:', { fileName, filePath });
    await writeFile(filePath, buffer);
    console.log('✅ [UPLOAD] File saved locally successfully');

    // Upload to OpenAI Vector Store following cursor rules exactly
    const vectorStoreId = process.env.OPENAI_VECTOR_STORE_ID;
    if (!vectorStoreId) {
      console.log('❌ [UPLOAD] Vector store ID not configured');
      return NextResponse.json({ 
        error: 'Vector store ID not configured. Please set OPENAI_VECTOR_STORE_ID in .env.local' 
      }, { status: 500 });
    }

    console.log(`🔗 [UPLOAD] Vector store ID found: ${vectorStoreId}`);

    // Create file first as per rules
    console.log('📤 [UPLOAD] Creating file in OpenAI...');
    const uploadedFile = await client.files.create({
      file: buffer,
      purpose: 'assistants',
    });
    console.log(`✅ [UPLOAD] File created in OpenAI with ID: ${uploadedFile.id}`);

    // Add file to vector store as per rules
    console.log(`🔗 [UPLOAD] Adding file to vector store: ${vectorStoreId}`);
    const result = await client.beta.vectorStores.files.create(
      vectorStoreId,
      {
        file_id: uploadedFile.id,
      }
    );
    console.log('✅ [UPLOAD] File added to vector store successfully');

    // Check status as per rules - wait for completion
    console.log('⏳ [UPLOAD] Waiting for file processing to complete...');
    let fileStatus = 'in_progress';
    let attempts = 0;
    const maxAttempts = 30; // 30 seconds max wait
    
    while (fileStatus === 'in_progress' && attempts < maxAttempts) {
      attempts++;
      console.log(`🔄 [UPLOAD] Checking status (attempt ${attempts}/${maxAttempts})...`);
      
      const statusCheck = await client.beta.vectorStores.files.list({
        vector_store_id: vectorStoreId,
      });
      
      const fileEntry = statusCheck.data.find(f => f.id === uploadedFile.id);
      if (fileEntry) {
        fileStatus = fileEntry.status;
        console.log(`📊 [UPLOAD] File status: ${fileStatus}`);
      }
      
      if (fileStatus === 'in_progress') {
        console.log('⏳ [UPLOAD] Still processing, waiting 1 second...');
        await new Promise(resolve => setTimeout(resolve, 1000));
      }
    }
    
    if (fileStatus === 'completed') {
      console.log('🎉 [UPLOAD] File processing completed successfully!');
    } else if (attempts >= maxAttempts) {
      console.log('⚠️ [UPLOAD] File processing timeout, but continuing...');
    } else {
      console.log(`⚠️ [UPLOAD] File processing ended with status: ${fileStatus}`);
    }

    console.log('🎉 [UPLOAD] Upload process completed successfully!');
    return NextResponse.json({ 
      success: true, 
      message: 'PDF uploaded successfully',
      fileName: file.name,
      fileId: uploadedFile.id,
      vectorStoreId: vectorStoreId,
      processingStatus: fileStatus
    });

  } catch (error) {
    console.error('❌ [UPLOAD] Upload error:', error);
    console.error('❌ [UPLOAD] Error details:', {
      message: error.message,
      stack: error.stack,
      name: error.name
    });
    return NextResponse.json(
      { error: 'Failed to upload file', details: error.message }, 
      { status: 500 }
    );
  }
}

