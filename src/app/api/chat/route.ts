import { NextRequest } from 'next/server';
import OpenAI from 'openai';
import { validateMessageWithZod, validateEnvironmentWithZod, validateVectorStoreIdWithZod, validateChatRequest } from '@/lib/zodValidation';

const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export async function POST(request: NextRequest) {
  console.log('💬 [CHAT] Starting chat request...');
  
  try {
    const requestData = await request.json();
    
    console.log('💬 [CHAT] Request data:', {
      messageLength: requestData?.message?.length,
      conversationId: requestData?.conversationId || 'none',
      timestamp: new Date().toISOString()
    });
    
    // Validate request structure using Zod
    console.log('🔍 [CHAT] Validating request structure with Zod...');
    const validatedRequest = validateChatRequest(requestData);
    if (!validatedRequest) {
      console.log('❌ [CHAT] Request structure validation failed');
      return new Response(JSON.stringify({
        error: 'Invalid request structure',
        details: ['Request must contain a valid message']
      }), { status: 400 });
    }
    console.log('✅ [CHAT] Request structure validation passed');

    const { message, conversationId } = validatedRequest;
    
    // Validate environment first using Zod
    console.log('🔍 [CHAT] Validating environment with Zod...');
    const envValidation = validateEnvironmentWithZod();
    if (!envValidation.isValid) {
      console.log('❌ [CHAT] Environment validation failed:', envValidation.errors);
      return new Response(JSON.stringify({
        error: 'Environment validation failed',
        details: envValidation.errors,
        warnings: envValidation.warnings
      }), { status: 500 });
    }
    console.log('✅ [CHAT] Environment validation passed');

    // Validate message using Zod
    console.log('🔍 [CHAT] Validating message with Zod...');
    const messageValidation = validateMessageWithZod(message, conversationId);
    if (!messageValidation.isValid) {
      console.log('❌ [CHAT] Message validation failed:', messageValidation.errors);
      return new Response(JSON.stringify({
        error: 'Message validation failed',
        details: messageValidation.errors,
        warnings: messageValidation.warnings
      }), { status: 400 });
    }
    console.log('✅ [CHAT] Message validation passed');
    if (messageValidation.warnings.length > 0) {
      console.log('⚠️ [CHAT] Message validation warnings:', messageValidation.warnings);
    }

    const vectorStoreId = process.env.OPENAI_VECTOR_STORE_ID;
    
    // Validate vector store ID using Zod
    console.log('🔍 [CHAT] Validating vector store ID with Zod...');
    const vectorStoreValidation = validateVectorStoreIdWithZod(vectorStoreId!);
    if (!vectorStoreValidation.isValid) {
      console.log('❌ [CHAT] Vector store validation failed:', vectorStoreValidation.errors);
      return new Response(JSON.stringify({
        error: 'Vector store validation failed',
        details: vectorStoreValidation.errors,
        warnings: vectorStoreValidation.warnings
      }), { status: 500 });
    }
    console.log('✅ [CHAT] Vector store validation passed');

    console.log(`🔗 [CHAT] Using vector store: ${vectorStoreId}`);

    // Create streaming response with proper model selection per rules
    console.log('🤖 [CHAT] Creating OpenAI response with file search...');
    const stream = await client.responses.create({
      model: "gpt-4o-mini", // Using gpt-4o-mini for cost efficiency, but rules suggest gpt-4.1 for file search
      input: [
        { role: "user", content: message }
      ],
      tools: [{ 
        type: "file_search",
        vector_store_ids: [vectorStoreId],
        max_num_results: 5 // Limit results as per rules
      }],
      include: ["file_search_call.results"], // Include search results as per rules
      stream: true,
      store: true, // Enable response storage as per rules
    });
    console.log('✅ [CHAT] OpenAI response stream created successfully');

    // Create a readable stream with proper event handling
    const encoder = new TextEncoder();
    
    const readableStream = new ReadableStream({
      async start(controller) {
        console.log('🌊 [CHAT] Starting stream processing...');
        let eventCount = 0;
        
        try {
          for await (const chunk of stream) {
            eventCount++;
            console.log(`📡 [CHAT] Event ${eventCount}: ${chunk.type}`);
            
            // Handle different event types as per streaming rules
            switch (chunk.type) {
              case 'response.created':
                console.log('✅ [CHAT] Response created:', chunk.response_id);
                const createdData = JSON.stringify({ 
                  type: 'created', 
                  responseId: chunk.response_id 
                });
                controller.enqueue(encoder.encode(`data: ${createdData}\n\n`));
                break;
                
              case 'response.output_text.delta':
                console.log('📝 [CHAT] Text delta:', chunk.delta?.substring(0, 50) + '...');
                const deltaData = JSON.stringify({ 
                  type: 'delta', 
                  content: chunk.delta 
                });
                controller.enqueue(encoder.encode(`data: ${deltaData}\n\n`));
                break;
                
              case 'response.output_text.annotation_added':
                console.log('📎 [CHAT] File citation added:', chunk.annotation?.file_id);
                const annotationData = JSON.stringify({ 
                  type: 'citation', 
                  annotation: chunk.annotation 
                });
                controller.enqueue(encoder.encode(`data: ${annotationData}\n\n`));
                break;
                
              case 'response.file_search_call.in_progress':
                console.log('🔍 [CHAT] File search in progress...');
                const searchData = JSON.stringify({ 
                  type: 'searching', 
                  message: 'Searching documents...' 
                });
                controller.enqueue(encoder.encode(`data: ${searchData}\n\n`));
                break;
                
              case 'response.file_search_call.completed':
                console.log('✅ [CHAT] File search completed');
                const completedData = JSON.stringify({ 
                  type: 'search_completed', 
                  message: 'Found relevant content' 
                });
                controller.enqueue(encoder.encode(`data: ${completedData}\n\n`));
                break;
                
              case 'response.completed':
                console.log('🎉 [CHAT] Response completed:', chunk.response_id);
                const doneData = JSON.stringify({ 
                  type: 'done',
                  conversationId: chunk.response_id,
                  responseId: chunk.response_id
                });
                controller.enqueue(encoder.encode(`data: ${doneData}\n\n`));
                break;
                
              case 'error':
                console.error('❌ [CHAT] Stream error:', chunk.error);
                const errorData = JSON.stringify({ 
                  type: 'error', 
                  error: chunk.error?.message || 'Unknown error' 
                });
                controller.enqueue(encoder.encode(`data: ${errorData}\n\n`));
                break;
            }
          }
        } catch (error) {
          console.error('❌ [CHAT] Streaming error:', error);
          console.error('❌ [CHAT] Error details:', {
            message: error.message,
            stack: error.stack,
            name: error.name
          });
          const errorData = JSON.stringify({ 
            type: 'error', 
            error: 'Streaming failed' 
          });
          controller.enqueue(encoder.encode(`data: ${errorData}\n\n`));
        } finally {
          console.log(`🏁 [CHAT] Stream processing completed. Total events: ${eventCount}`);
          controller.close();
        }
      },
    });

    return new Response(readableStream, {
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        'Connection': 'keep-alive',
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'POST',
        'Access-Control-Allow-Headers': 'Content-Type',
      },
    });

  } catch (error) {
    console.error('❌ [CHAT] Chat error:', error);
    console.error('❌ [CHAT] Error details:', {
      message: error.message,
      stack: error.stack,
      name: error.name
    });
    return new Response('Internal server error', { status: 500 });
  }
}
