'use client';

import React, { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { CheckCircle, XCircle, AlertTriangle, RefreshCw, Shield } from 'lucide-react';
import { validateApplicationWithZod } from '@/lib/zodValidation';

interface ValidationStatusProps {
  onValidationChange?: (isValid: boolean) => void;
}

export function ValidationStatus({ onValidationChange }: ValidationStatusProps) {
  const [validationResult, setValidationResult] = useState<any>(null);
  const [isValidating, setIsValidating] = useState(false);
  const [lastChecked, setLastChecked] = useState<Date | null>(null);

  const runValidation = async () => {
    setIsValidating(true);
    console.log('🔍 [VALIDATION] Running application validation with Zod...');
    
    try {
      // Use Zod validation
      const result = validateApplicationWithZod();
      setValidationResult(result);
      setLastChecked(new Date());
      onValidationChange?.(result.isValid);
      
      console.log(`${result.isValid ? '✅' : '❌'} [VALIDATION] Application validation completed with Zod:`, {
        isValid: result.isValid,
        errors: result.errors.length,
        warnings: result.warnings.length
      });
    } catch (error) {
      console.error('❌ [VALIDATION] Validation failed:', error);
      setValidationResult({
        isValid: false,
        errors: ['Validation check failed'],
        warnings: []
      });
    } finally {
      setIsValidating(false);
    }
  };

  useEffect(() => {
    runValidation();
  }, []);

  const getStatusIcon = () => {
    if (!validationResult) return <RefreshCw className="h-4 w-4 animate-spin" />;
    if (validationResult.isValid) return <CheckCircle className="h-4 w-4 text-green-500" />;
    return <XCircle className="h-4 w-4 text-red-500" />;
  };

  const getStatusColor = () => {
    if (!validationResult) return 'secondary';
    if (validationResult.isValid) return 'default';
    return 'destructive';
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Shield className="h-5 w-5" />
          Application Validation
        </CardTitle>
        <CardDescription>
          System health and configuration validation
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            {getStatusIcon()}
            <span className="font-medium">
              {validationResult ? (validationResult.isValid ? 'All Systems Valid' : 'Validation Issues Found') : 'Checking...'}
            </span>
            <Badge variant={getStatusColor()}>
              {validationResult ? (validationResult.isValid ? 'Valid' : 'Invalid') : 'Checking'}
            </Badge>
          </div>
          <Button 
            variant="outline" 
            size="sm" 
            onClick={runValidation}
            disabled={isValidating}
          >
            <RefreshCw className={`h-4 w-4 mr-2 ${isValidating ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
        </div>

        {lastChecked && (
          <p className="text-sm text-muted-foreground">
            Last checked: {lastChecked.toLocaleTimeString()}
          </p>
        )}

        {validationResult && (
          <div className="space-y-3">
            {validationResult.errors.length > 0 && (
              <Alert variant="destructive">
                <XCircle className="h-4 w-4" />
                <AlertTitle>Errors ({validationResult.errors.length})</AlertTitle>
                <AlertDescription>
                  <ul className="list-disc list-inside space-y-1">
                    {validationResult.errors.map((error: string, index: number) => (
                      <li key={index} className="text-sm">{error}</li>
                    ))}
                  </ul>
                </AlertDescription>
              </Alert>
            )}

            {validationResult.warnings.length > 0 && (
              <Alert>
                <AlertTriangle className="h-4 w-4" />
                <AlertTitle>Warnings ({validationResult.warnings.length})</AlertTitle>
                <AlertDescription>
                  <ul className="list-disc list-inside space-y-1">
                    {validationResult.warnings.map((warning: string, index: number) => (
                      <li key={index} className="text-sm">{warning}</li>
                    ))}
                  </ul>
                </AlertDescription>
              </Alert>
            )}

            {validationResult.isValid && validationResult.errors.length === 0 && validationResult.warnings.length === 0 && (
              <Alert>
                <CheckCircle className="h-4 w-4" />
                <AlertTitle>All Validations Passed</AlertTitle>
                <AlertDescription>
                  Your application configuration is valid and ready to use.
                </AlertDescription>
              </Alert>
            )}
          </div>
        )}

        <div className="text-xs text-muted-foreground">
          <p><strong>What is validation?</strong></p>
          <p>Validation ensures your application is properly configured and secure:</p>
          <ul className="list-disc list-inside mt-1 space-y-1">
            <li>Environment variables are set correctly</li>
            <li>API keys are valid format</li>
            <li>Vector store IDs are properly formatted</li>
            <li>File uploads meet security requirements</li>
            <li>User input is safe and properly formatted</li>
          </ul>
        </div>
      </CardContent>
    </Card>
  );
}
