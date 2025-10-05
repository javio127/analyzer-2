import OpenAI from 'openai';

const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export async function verifyVectorStore() {
  const vectorStoreId = process.env.OPENAI_VECTOR_STORE_ID;
  
  console.log('🔍 [VECTOR_STORE] Verifying vector store...');
  
  if (!vectorStoreId) {
    console.log('❌ [VECTOR_STORE] OPENAI_VECTOR_STORE_ID not configured');
    throw new Error('OPENAI_VECTOR_STORE_ID not configured in environment variables');
  }

  console.log(`🔗 [VECTOR_STORE] Checking vector store: ${vectorStoreId}`);

  try {
    // Verify the vector store exists and is accessible
    const vectorStore = await client.beta.vectorStores.retrieve(vectorStoreId);
    
    console.log('✅ [VECTOR_STORE] Vector store verified:', {
      id: vectorStore.id,
      name: vectorStore.name,
      status: vectorStore.status,
      fileCounts: vectorStore.file_counts
    });
    
    return {
      id: vectorStore.id,
      name: vectorStore.name,
      status: vectorStore.status,
      file_counts: vectorStore.file_counts,
      created_at: vectorStore.created_at
    };
  } catch (error) {
    console.error('❌ [VECTOR_STORE] Verification failed:', error);
    throw new Error(`Failed to access vector store ${vectorStoreId}: ${error}`);
  }
}

export async function listVectorStoreFiles() {
  const vectorStoreId = process.env.OPENAI_VECTOR_STORE_ID;
  
  console.log('📁 [VECTOR_STORE] Listing files in vector store...');
  
  if (!vectorStoreId) {
    console.log('❌ [VECTOR_STORE] OPENAI_VECTOR_STORE_ID not configured');
    throw new Error('OPENAI_VECTOR_STORE_ID not configured');
  }

  try {
    const files = await client.beta.vectorStores.files.list({
      vector_store_id: vectorStoreId,
    });
    
    console.log(`📁 [VECTOR_STORE] Found ${files.data.length} files:`, 
      files.data.map(f => ({ id: f.id, status: f.status }))
    );
    
    return files.data.map(file => ({
      id: file.id,
      status: file.status,
      created_at: file.created_at,
      usage_bytes: file.usage_bytes
    }));
  } catch (error) {
    console.error('❌ [VECTOR_STORE] Failed to list files:', error);
    throw new Error(`Failed to list files in vector store: ${error}`);
  }
}

export async function getVectorStoreStatus() {
  console.log('📊 [VECTOR_STORE] Getting comprehensive status...');
  
  try {
    const vectorStore = await verifyVectorStore();
    const files = await listVectorStoreFiles();
    
    const status = {
      vectorStore,
      files,
      totalFiles: files.length,
      readyFiles: files.filter(f => f.status === 'completed').length
    };
    
    console.log('✅ [VECTOR_STORE] Status retrieved:', {
      totalFiles: status.totalFiles,
      readyFiles: status.readyFiles,
      vectorStoreName: vectorStore.name
    });
    
    return status;
  } catch (error) {
    console.error('❌ [VECTOR_STORE] Status check failed:', error);
    return {
      error: error.message,
      vectorStore: null,
      files: [],
      totalFiles: 0,
      readyFiles: 0
    };
  }
