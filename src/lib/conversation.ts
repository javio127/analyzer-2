import OpenAI from 'openai';

const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export async function createConversation(): Promise<string> {
  try {
    const conversation = await client.conversations.create();
    return conversation.id;
  } catch (error) {
    console.error('Failed to create conversation:', error);
    throw new Error('Failed to create conversation');
  }
}

export async function getConversationMessages(conversationId: string) {
  try {
    const conversation = await client.conversations.retrieve(conversationId);
    return conversation.items || [];
  } catch (error) {
    console.error('Failed to get conversation messages:', error);
    return [];
  }
}

export function formatMessagesForAPI(messages: Array<{role: string, content: string}>) {
  return messages.map(msg => ({
    role: msg.role as 'user' | 'assistant',
    content: msg.content
  }));
}
