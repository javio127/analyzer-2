# 🧭 Meta-Prompt Spec — PDF Chat Analyzer (Next.js + OpenAI Responses API)

## 🧠 Context for the LLM
You are building a **Next.js web application** that allows a user to upload PDFs, automatically adds them to an existing **OpenAI vector store**, and enables them to chat with an **AI agent** about the uploaded content.  
The app will use **OpenAI’s Responses API** for retrieval-augmented generation (RAG) with the following capabilities:

- File Search via a linked Vector Store  
- Retrieval with context-aware responses  
- Persistent conversation state  
- Streaming responses  
- Selection of the appropriate OpenAI model per use case  
- ShadCN components for clean UI  
- Supabase for lightweight file tracking (optional)

The human developer will create a **vector store manually** on the OpenAI dashboard (e.g., `vs_pdf_analysis`) and provide its ID.  
The system should **read and write** to that store when new PDFs are uploaded.

---

## 🧩 What to Build
A **Next.js webapp** that:
1. Lets users upload PDFs via drag & drop or file picker.
2. On upload, the PDF is sent to the OpenAI Vector Store (using its ID).
3. The vector store indexes the document using embeddings automatically.
4. Users can then chat with an AI agent about the content of uploaded PDFs.
5. The chat interface supports **streaming responses**, conversation memory, and context retrieval from the vector store.

---

## 💬 User Journey

### 1. Upload
- User drags and drops or clicks to upload a PDF.  
- The file is sent to the backend (`/api/upload` endpoint).  
- Backend calls the OpenAI API:
  ```ts
  await client.beta.vectorStores.files.create({
    vector_store_id: process.env.OPENAI_VECTOR_STORE_ID,
    file: fs.createReadStream(pdfFilePath),
  });
  ```
- Once uploaded, a success message is displayed.

### 2. Chat
- User types a question like:  
  > “Summarize the introduction.”  
- The frontend calls `/api/chat` with the user’s message.
- The backend sends the message to the **Responses API** with:
  ```ts
  await client.responses.create({
    model: "gpt-4.1",
    input: userPrompt,
    tools: [{ type: "file_search" }],
    vector_store_ids: [process.env.OPENAI_VECTOR_STORE_ID],
    conversation: conversation_id, // maintain state
    stream: true
  });
  ```
- The assistant streams the reply back to the frontend in real-time.

---

## ⚙️ Stack and Dependencies

| Layer | Technology |
|-------|-------------|
| Frontend | Next.js 14 + React + Tailwind + ShadCN |
| Backend | Next.js API routes |
| AI API | OpenAI Responses API |
| File Storage | OpenAI Vector Store |
| Optional | Supabase for upload history |

---

## 🧱 Key Components

### 1. `/api/upload.ts`
Handles PDF uploads and sends them to the vector store:
- Validates file type
- Calls OpenAI `vectorStores.files.create`
- Returns upload confirmation

### 2. `/api/chat.ts`
Handles user chat messages:
- Sends input + conversation state to Responses API
- Streams assistant replies back to frontend

### 3. `/components/ChatUI.tsx`
Implements:
- Scrollable chat window
- Streaming message display
- Input field and submit button

### 4. `/components/FileUploader.tsx`
Implements:
- Drag & drop or click to upload
- Progress indicator
- File validation (PDF only)

---

## 🚀 Example Responses API Usage

```ts
import OpenAI from "openai";
const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

const response = await client.responses.create({
  model: "gpt-4.1",
  input: [
    { role: "user", content: "Summarize the PDF intro" }
  ],
  tools: [{ type: "file_search" }],
  vector_store_ids: [process.env.OPENAI_VECTOR_STORE_ID],
  stream: true,
});
```

Handle streaming in the API route with `ReadableStream` and forward it to the client via SSE or fetch streaming.

---

## 🪄 Cursor Rule Reference
In `.cursor/rules`, include:

```yaml
rules:
  - name: "PDF Analyzer"
    description: "Analyzes uploaded PDFs using the Responses API and file_search."
    model: "gpt-4.1"
    tools:
      - type: "file_search"
    env:
      - "OPENAI_VECTOR_STORE_ID"
    actions:
      - match: "upload"
        do: "vector_store.add_files"
      - match: "ask"
        do: "file_search.query"
```

---

## ✅ Acceptance Criteria

- [ ] Uploads only accept `.pdf`  
- [ ] Successfully adds file to vector store via OpenAI API  
- [ ] Chat retrieves and references PDF content accurately  
- [ ] Supports multi-turn conversations  
- [ ] Responses stream live  
- [ ] Clean UI using ShadCN and Tailwind  
- [ ] Configurable vector store ID in `.env`

---

## 🧩 Next Steps

1. Set up your OpenAI vector store in the dashboard  
2. Save its ID to `.env` as `OPENAI_VECTOR_STORE_ID`  
3. Implement `/api/upload` and `/api/chat` routes  
4. Build `ChatUI` and `FileUploader` components  
5. Connect frontend to backend with streaming  

---

**References**
- [OpenAI Vector Stores API Reference](https://platform.openai.com/docs/api-reference/vector-stores)
- [OpenAI Responses API Reference](https://platform.openai.com/docs/api-reference/responses)
- [File Search Tool Docs](https://platform.openai.com/docs/assistants/tools/file-search/vector-stores)
- [Cookbook: File Search with Responses API](https://cookbook.openai.com/examples/file_search_responses)
