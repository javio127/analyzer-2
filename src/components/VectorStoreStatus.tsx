'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Database, RefreshCw, CheckCircle, AlertCircle } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';

interface VectorStoreStatus {
  connected: boolean;
  vectorStore?: {
    id: string;
    name: string;
    status: string;
    file_counts: any;
    created_at: number;
  };
  files?: Array<{
    id: string;
    status: string;
    created_at: number;
    usage_bytes: number;
  }>;
  totalFiles: number;
  readyFiles: number;
  error?: string;
}

export function VectorStoreStatus() {
  const [status, setStatus] = useState<VectorStoreStatus | null>(null);
  const [loading, setLoading] = useState(true);

  const checkStatus = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/vector-store/status');
      const data = await response.json();
      setStatus(data);
    } catch (error) {
      console.error('Failed to check vector store status:', error);
      setStatus({
        connected: false,
        error: 'Failed to connect to vector store',
        totalFiles: 0,
        readyFiles: 0
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    checkStatus();
  }, []);

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Database className="w-5 h-5" />
            Vector Store Status
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-2">
            <RefreshCw className="w-4 h-4 animate-spin" />
            <span>Checking connection...</span>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Database className="w-5 h-5" />
          Vector Store Status
          <Button 
            variant="outline" 
            size="sm" 
            onClick={checkStatus}
            disabled={loading}
          >
            <RefreshCw className="w-4 h-4" />
          </Button>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {status?.connected ? (
          <>
            <div className="flex items-center gap-2">
              <CheckCircle className="w-5 h-5 text-green-500" />
              <span className="font-medium">Connected</span>
            </div>
            
            {status.vectorStore && (
              <div className="space-y-2">
                <div>
                  <span className="text-sm text-muted-foreground">Store ID:</span>
                  <code className="ml-2 text-xs bg-muted px-2 py-1 rounded">
                    {status.vectorStore.id}
                  </code>
                </div>
                <div>
                  <span className="text-sm text-muted-foreground">Name:</span>
                  <span className="ml-2">{status.vectorStore.name}</span>
                </div>
                <div>
                  <span className="text-sm text-muted-foreground">Status:</span>
                  <Badge variant="secondary" className="ml-2">
                    {status.vectorStore.status}
                  </Badge>
                </div>
              </div>
            )}

            <div className="grid grid-cols-2 gap-4">
              <div className="text-center">
                <div className="text-2xl font-bold">{status.totalFiles}</div>
                <div className="text-sm text-muted-foreground">Total Files</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-green-600">{status.readyFiles}</div>
                <div className="text-sm text-muted-foreground">Ready Files</div>
              </div>
            </div>

            {status.files && status.files.length > 0 && (
              <div>
                <h4 className="font-medium mb-2">Recent Files:</h4>
                <div className="space-y-1">
                  {status.files.slice(0, 3).map((file) => (
                    <div key={file.id} className="flex items-center justify-between text-sm">
                      <code className="text-xs">{file.id}</code>
                      <Badge 
                        variant={file.status === 'completed' ? 'default' : 'secondary'}
                        className="text-xs"
                      >
                        {file.status}
                      </Badge>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        ) : (
          <Alert>
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              {status?.error || 'Not connected to vector store'}
              <br />
              <span className="text-sm">
                Make sure to set OPENAI_VECTOR_STORE_ID in your .env.local file
              </span>
            </AlertDescription>
          </Alert>
        )}
      </CardContent>
    </Card>
  );
}
