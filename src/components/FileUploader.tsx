'use client';

import { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Upload, FileText, CheckCircle, AlertCircle } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { validateFile } from '@/lib/validation';

interface FileUploaderProps {
  onUploadSuccess?: (fileName: string) => void;
}

export function FileUploader({ onUploadSuccess }: FileUploaderProps) {
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadStatus, setUploadStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [message, setMessage] = useState('');

  const onDrop = useCallback(async (acceptedFiles: File[]) => {
    const file = acceptedFiles[0];
    if (!file) return;

    console.log('📁 [FRONTEND] File dropped:', {
      name: file.name,
      type: file.type,
      size: `${(file.size / 1024 / 1024).toFixed(2)} MB`
    });

    setIsUploading(true);
    setUploadProgress(0);
    setUploadStatus('idle');
    setMessage('');

    try {
      console.log('📤 [FRONTEND] Preparing form data...');
      const formData = new FormData();
      formData.append('file', file);

      // Simulate progress
      console.log('⏳ [FRONTEND] Starting upload progress simulation...');
      const progressInterval = setInterval(() => {
        setUploadProgress(prev => {
          if (prev >= 90) {
            clearInterval(progressInterval);
            return 90;
          }
          return prev + 10;
        });
      }, 200);

      console.log('🌐 [FRONTEND] Making upload request to /api/upload...');
      const response = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });

      clearInterval(progressInterval);
      setUploadProgress(100);
      console.log('✅ [FRONTEND] Upload request completed');

      if (!response.ok) {
        const error = await response.json();
        console.error('❌ [FRONTEND] Upload failed:', error);
        throw new Error(error.error || 'Upload failed');
      }

      const result = await response.json();
      console.log('🎉 [FRONTEND] Upload successful:', result);
      
      setUploadStatus('success');
      setMessage(`Successfully uploaded ${result.fileName}`);
      onUploadSuccess?.(result.fileName);

    } catch (error) {
      console.error('❌ [FRONTEND] Upload error:', error);
      setUploadStatus('error');
      setMessage(error instanceof Error ? error.message : 'Upload failed');
    } finally {
      console.log('🏁 [FRONTEND] Upload process completed');
      setIsUploading(false);
    }
  }, [onUploadSuccess]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': ['.pdf']
    },
    multiple: false,
    disabled: isUploading
  });

  return (
    <Card className="w-full max-w-md mx-auto">
      <CardContent className="p-6">
        <div
          {...getRootProps()}
          className={`
            border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors
            ${isDragActive ? 'border-primary bg-primary/5' : 'border-muted-foreground/25'}
            ${isUploading ? 'cursor-not-allowed opacity-50' : 'hover:border-primary hover:bg-primary/5'}
          `}
        >
          <input {...getInputProps()} />
          
          <div className="flex flex-col items-center space-y-4">
            {isUploading ? (
              <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin" />
            ) : uploadStatus === 'success' ? (
              <CheckCircle className="w-12 h-12 text-green-500" />
            ) : uploadStatus === 'error' ? (
              <AlertCircle className="w-12 h-12 text-red-500" />
            ) : (
              <Upload className="w-12 h-12 text-muted-foreground" />
            )}

            <div className="space-y-2">
              <h3 className="text-lg font-semibold">
                {isUploading ? 'Uploading...' : 
                 uploadStatus === 'success' ? 'Upload Complete!' :
                 uploadStatus === 'error' ? 'Upload Failed' :
                 'Upload PDF Document'}
              </h3>
              
              <p className="text-sm text-muted-foreground">
                {isDragActive ? 'Drop the PDF here' :
                 isUploading ? 'Processing your file...' :
                 'Drag & drop a PDF file here, or click to select'}
              </p>
            </div>

            {!isUploading && uploadStatus !== 'success' && (
              <Button variant="outline" className="mt-4">
                <FileText className="w-4 h-4 mr-2" />
                Choose File
              </Button>
            )}
          </div>

          {isUploading && (
            <div className="mt-4 space-y-2">
              <Progress value={uploadProgress} className="w-full" />
              <p className="text-sm text-muted-foreground">{uploadProgress}% complete</p>
            </div>
          )}
        </div>

        {message && (
          <Alert className={`mt-4 ${uploadStatus === 'error' ? 'border-red-200 bg-red-50' : 'border-green-200 bg-green-50'}`}>
            <AlertDescription className={uploadStatus === 'error' ? 'text-red-800' : 'text-green-800'}>
              {message}
            </AlertDescription>
          </Alert>
        )}
      </CardContent>
    </Card>
  );
}
