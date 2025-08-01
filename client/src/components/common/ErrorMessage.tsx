import { AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface ErrorMessageProps {
  message: string;
  onRetry?: () => void;
}

export default function ErrorMessage({ message, onRetry }: ErrorMessageProps) {
  return (
    <div className="flex flex-col items-center justify-center p-8 text-center">
      <AlertCircle className="w-12 h-12 text-red-500 mb-4" />
      <p className="text-lg text-slate-300 mb-4">{message}</p>
      {onRetry && (
        <Button onClick={onRetry} variant="outline">
          נסה שוב
        </Button>
      )}
    </div>
  );
}