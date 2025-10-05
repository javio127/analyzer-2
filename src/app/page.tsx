'use client';

import { useState } from 'react';
import { FileUploader } from '@/components/FileUploader';
import { ChatUI } from '@/components/ChatUI';
import { VectorStoreStatus } from '@/components/VectorStoreStatus';
import { ValidationStatus } from '@/components/ValidationStatus';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Upload, MessageSquare, Database, Shield } from 'lucide-react';

export default function Home() {
  const [uploadedFiles, setUploadedFiles] = useState<string[]>([]);

  const handleUploadSuccess = (fileName: string) => {
    setUploadedFiles(prev => [...prev, fileName]);
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold mb-2">PDF Chat Analyzer</h1>
          <p className="text-muted-foreground">
            Upload PDFs and chat with an AI about their content
          </p>
        </div>

            <Tabs defaultValue="upload" className="max-w-4xl mx-auto">
              <TabsList className="grid w-full grid-cols-4">
                <TabsTrigger value="upload" className="flex items-center gap-2">
                  <Upload className="w-4 h-4" />
                  Upload PDFs
                </TabsTrigger>
                <TabsTrigger value="chat" className="flex items-center gap-2">
                  <MessageSquare className="w-4 h-4" />
                  Chat
                </TabsTrigger>
                <TabsTrigger value="status" className="flex items-center gap-2">
                  <Database className="w-4 h-4" />
                  Vector Store
                </TabsTrigger>
                <TabsTrigger value="validation" className="flex items-center gap-2">
                  <Shield className="w-4 h-4" />
                  Validation
                </TabsTrigger>
              </TabsList>

          <TabsContent value="upload" className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle>Upload Documents</CardTitle>
              </CardHeader>
              <CardContent>
                <FileUploader onUploadSuccess={handleUploadSuccess} />
                
                {uploadedFiles.length > 0 && (
                  <div className="mt-6">
                    <h3 className="text-lg font-semibold mb-3">Uploaded Files</h3>
                    <div className="space-y-2">
                      {uploadedFiles.map((file, index) => (
                        <div key={index} className="flex items-center gap-2 p-2 bg-muted rounded">
                          <div className="w-2 h-2 bg-green-500 rounded-full" />
                          <span className="text-sm">{file}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="chat" className="mt-6">
            <ChatUI />
          </TabsContent>

              <TabsContent value="status" className="mt-6">
                <VectorStoreStatus />
              </TabsContent>

              <TabsContent value="validation" className="mt-6">
                <ValidationStatus />
              </TabsContent>
            </Tabs>
      </div>
    </div>
  );
}
