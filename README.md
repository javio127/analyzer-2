# PDF Chat Analyzer

A Next.js application that allows users to upload PDFs to an OpenAI vector store and chat with an AI about their content using the OpenAI Responses API.

## Features

- 📄 **PDF Upload**: Drag & drop interface with comprehensive file validation
- 🤖 **AI Chat**: Streaming chat interface with conversation memory
- 🔍 **File Search**: Uses OpenAI's file search tool for retrieval-augmented generation
- 💬 **Streaming Responses**: Real-time streaming of AI responses
- 🛡️ **Comprehensive Validation**: Zod schema-based validation for security and reliability
- 📊 **Status Monitoring**: Real-time vector store and system status
- 🎨 **Modern UI**: Built with Next.js, Tailwind CSS, and shadcn/ui components
- 📱 **Responsive**: Works on desktop and mobile devices

## Prerequisites

1. **OpenAI API Key**: Get your API key from [OpenAI Platform](https://platform.openai.com/api-keys)
2. **OpenAI Vector Store**: Create a vector store in the [OpenAI Dashboard](https://platform.openai.com/storage) and note its ID

## Setup

1. **Clone and install dependencies**:
   ```bash
   npm install
   ```

2. **Create OpenAI Vector Store**:
   - Go to [OpenAI Dashboard](https://platform.openai.com/storage)
   - Click "Create Vector Store"
   - Give it a name (e.g., "PDF Analysis Store")
   - Copy the Vector Store ID (starts with `vs_`)

3. **Configure environment variables**:
   The `.env.local` file has been created with placeholders. Update it with your actual values:
   ```env
   OPENAI_API_KEY=sk-your-actual-api-key-here
   OPENAI_VECTOR_STORE_ID=vs_your-actual-vector-store-id-here
   NEXT_PUBLIC_APP_NAME="PDF Chat Analyzer"
   ```

4. **Verify Vector Store Connection**:
   - Start the development server: `npm run dev`
   - Navigate to [http://localhost:3000](http://localhost:3000)
   - Go to the "Vector Store" tab to verify connection
   - You should see your vector store details and file count

5. **Check System Validation**:
   - Go to the "Validation" tab to see comprehensive system validation results
   - This checks environment variables, API keys, vector store configuration, and security settings
   - Fix any validation errors before using the application

6. **Test the Application**:
   - Upload a PDF in the "Upload PDFs" tab
   - Wait for processing to complete
   - Switch to "Chat" tab and ask questions about your PDF

## Usage

### 1. Upload PDFs
- Go to the "Upload PDFs" tab
- Drag and drop a PDF file or click to select one
- Wait for the upload to complete
- The file will be automatically added to your OpenAI vector store

### 2. Chat with AI
- Switch to the "Chat" tab
- Ask questions about your uploaded PDFs
- Examples:
  - "Summarize the main points"
  - "What are the key findings?"
  - "Explain the methodology section"
  - "What recommendations are made?"

## What is Validation?

**Validation** is the process of checking that data, configuration, and inputs meet specific requirements before processing. In this application, validation ensures:

### 🔒 **Security Validation**
- **File Type Validation**: Only PDF files are allowed to prevent malicious uploads
- **File Size Limits**: Maximum 50MB to prevent resource exhaustion
- **Input Sanitization**: User messages are checked for malicious content
- **API Key Format**: Ensures API keys follow proper format patterns

### ⚙️ **Configuration Validation**
- **Environment Variables**: Checks that required environment variables are set
- **API Key Validity**: Validates OpenAI API key format and length
- **Vector Store ID**: Ensures vector store ID follows correct format (`vs_` prefix)
- **File Names**: Checks for suspicious characters in file names

### 📊 **Data Validation**
- **Message Length**: Ensures chat messages are within reasonable limits (2-4000 characters)
- **File Content**: Validates file is not empty and has proper structure
- **Response Format**: Checks API responses contain expected fields
- **Conversation State**: Validates conversation IDs and state management

### 🛡️ **Error Prevention**
- **Early Detection**: Catches issues before they cause system failures
- **User Guidance**: Provides clear error messages to help users fix problems
- **System Health**: Monitors overall application health and configuration
- **Debugging Aid**: Helps developers identify configuration issues quickly

### 📋 **Validation Types**

1. **Client-Side Validation**: Immediate feedback in the browser
2. **Server-Side Validation**: Secure validation on the backend
3. **Environment Validation**: Configuration and setup validation
4. **Runtime Validation**: Continuous monitoring during operation
5. **Input Validation**: User input and file validation
6. **Output Validation**: API response and data validation

## API Endpoints

### `/api/upload`
- **Method**: POST
- **Body**: FormData with PDF file
- **Response**: Upload confirmation with file details

### `/api/chat`
- **Method**: POST
- **Body**: JSON with message and conversation ID
- **Response**: Server-sent events stream with AI responses

## Tech Stack

- **Frontend**: Next.js 15, React, TypeScript
- **Styling**: Tailwind CSS, shadcn/ui
- **AI**: OpenAI Responses API, File Search tool
- **Validation**: Zod schema validation
- **File Handling**: react-dropzone
- **Icons**: Lucide React

## Project Structure

```
src/
├── app/
│   ├── api/
│   │   ├── upload/route.ts    # PDF upload endpoint
│   │   └── chat/route.ts      # Chat streaming endpoint
│   ├── globals.css            # Global styles
│   ├── layout.tsx            # Root layout
│   └── page.tsx              # Main page
├── components/
│   ├── ui/                   # shadcn/ui components
│   ├── FileUploader.tsx     # PDF upload component
│   └── ChatUI.tsx           # Chat interface component
└── lib/
    └── utils.ts             # Utility functions
```

## Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `OPENAI_API_KEY` | Your OpenAI API key | Yes |
| `OPENAI_VECTOR_STORE_ID` | ID of your OpenAI vector store | Yes |
| `NEXT_PUBLIC_APP_NAME` | Application name | No |

## Troubleshooting

### Common Issues

1. **"Vector store ID not configured"**
   - Make sure `OPENAI_VECTOR_STORE_ID` is set in `.env.local`
   - Verify the vector store ID is correct (should start with `vs_`)
   - Check the "Vector Store" tab to see connection status

2. **"Upload failed"**
   - Check your OpenAI API key is valid
   - Ensure you have sufficient API credits
   - Verify the file is a valid PDF
   - Check the console logs for detailed error messages

3. **"Streaming failed"**
   - Check your internet connection
   - Verify OpenAI API key permissions
   - Ensure the vector store has files uploaded
   - Check the "Vector Store" tab to verify files are processed

4. **Vector Store Connection Issues**
   - Verify your API key has access to vector stores
   - Ensure the vector store ID exists and is accessible
   - Check that the vector store is not deleted or expired
   - Use the "Vector Store" tab to monitor connection status

5. **Files Not Processing**
   - Wait for file processing to complete (can take 1-2 minutes)
   - Check the "Vector Store" tab to see file status
   - Ensure files are in "completed" status before chatting

### Development Tips

- **Enhanced Logging**: The application includes comprehensive logging for debugging:
  - `🚀 [UPLOAD]` - File upload process logs
  - `💬 [CHAT]` - Chat API and streaming logs  
  - `📊 [STATUS]` - Vector store status logs
  - `🔍 [VECTOR_STORE]` - Vector store operations logs
  - `💬 [FRONTEND]` - Frontend interaction logs

- **Console Monitoring**: Open browser dev tools console to see detailed logs
- **Server Logs**: Check terminal running `npm run dev` for backend logs
- **Network Tab**: Use browser dev tools to monitor API requests
- **Environment Variables**: Verify `.env.local` is properly configured

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

MIT License - see LICENSE file for details.