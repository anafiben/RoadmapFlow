import { useCallback, useEffect, useRef, useState } from 'react';
import { WorkerMessage, WorkerResponse } from '@/workers/projectWorker';

export function useProjectWorker() {
  const workerRef = useRef<Worker | null>(null);
  const [isReady, setIsReady] = useState(false);
  const pendingTasks = useRef<Map<string, {
    resolve: (value: any) => void;
    reject: (error: Error) => void;
  }>>(new Map());

  useEffect(() => {
    // Create worker instance
    const worker = new Worker(new URL('@/workers/projectWorker.ts', import.meta.url), {
      type: 'module'
    });

    worker.onmessage = (event: MessageEvent<WorkerResponse>) => {
      const { id, payload, error } = event.data;
      const task = pendingTasks.current.get(id);
      
      if (task) {
        pendingTasks.current.delete(id);
        if (error) {
          task.reject(new Error(error));
        } else {
          task.resolve(payload);
        }
      }
    };

    worker.onerror = (error) => {
      console.error('Worker error:', error);
      setIsReady(false);
    };

    workerRef.current = worker;
    setIsReady(true);

    return () => {
      worker.terminate();
      workerRef.current = null;
      setIsReady(false);
      
      // Reject all pending tasks
      pendingTasks.current.forEach(({ reject }) => {
        reject(new Error('Worker terminated'));
      });
      pendingTasks.current.clear();
    };
  }, []);

  const sendMessage = useCallback(<T>(type: WorkerMessage['type'], payload: any): Promise<T> => {
    return new Promise((resolve, reject) => {
      if (!workerRef.current || !isReady) {
        reject(new Error('Worker not ready'));
        return;
      }

      const id = Math.random().toString(36).substring(7);
      pendingTasks.current.set(id, { resolve, reject });

      const message: WorkerMessage = { type, payload, id };
      workerRef.current.postMessage(message);
    });
  }, [isReady]);

  const filterProjects = useCallback((projects: any[], filters: any) => {
    return sendMessage('FILTER_PROJECTS', { projects, filters });
  }, [sendMessage]);

  const searchProjects = useCallback((projects: any[], query: string, options?: any) => {
    return sendMessage('SEARCH_PROJECTS', { projects, query, options });
  }, [sendMessage]);

  const calculateMetrics = useCallback((projects: any[]) => {
    return sendMessage('CALCULATE_METRICS', { projects });
  }, [sendMessage]);

  const sortProjects = useCallback((projects: any[], sortCriteria: any[]) => {
    return sendMessage('SORT_PROJECTS', { projects, sortCriteria });
  }, [sendMessage]);

  return {
    isReady,
    filterProjects,
    searchProjects,
    calculateMetrics,
    sortProjects
  };
}

// Hook for managing multiple workers
export function useWorkerPool(workerCount: number = navigator.hardwareConcurrency || 4) {
  const workersRef = useRef<Worker[]>([]);
  const [isReady, setIsReady] = useState(false);
  const currentWorkerIndex = useRef(0);
  const pendingTasks = useRef<Map<string, {
    resolve: (value: any) => void;
    reject: (error: Error) => void;
  }>>(new Map());

  useEffect(() => {
    const workers: Worker[] = [];

    for (let i = 0; i < workerCount; i++) {
      const worker = new Worker(new URL('@/workers/projectWorker.ts', import.meta.url), {
        type: 'module'
      });

      worker.onmessage = (event: MessageEvent<WorkerResponse>) => {
        const { id, payload, error } = event.data;
        const task = pendingTasks.current.get(id);
        
        if (task) {
          pendingTasks.current.delete(id);
          if (error) {
            task.reject(new Error(error));
          } else {
            task.resolve(payload);
          }
        }
      };

      worker.onerror = (error) => {
        console.error('Worker error:', error);
      };

      workers.push(worker);
    }

    workersRef.current = workers;
    setIsReady(true);

    return () => {
      workers.forEach(worker => worker.terminate());
      workersRef.current = [];
      setIsReady(false);
      
      // Reject all pending tasks
      pendingTasks.current.forEach(({ reject }) => {
        reject(new Error('Workers terminated'));
      });
      pendingTasks.current.clear();
    };
  }, [workerCount]);

  const sendMessage = useCallback(<T>(type: WorkerMessage['type'], payload: any): Promise<T> => {
    return new Promise((resolve, reject) => {
      if (!workersRef.current.length || !isReady) {
        reject(new Error('Workers not ready'));
        return;
      }

      // Round-robin worker selection
      const worker = workersRef.current[currentWorkerIndex.current];
      currentWorkerIndex.current = (currentWorkerIndex.current + 1) % workersRef.current.length;

      const id = Math.random().toString(36).substring(7);
      pendingTasks.current.set(id, { resolve, reject });

      const message: WorkerMessage = { type, payload, id };
      worker.postMessage(message);
    });
  }, [isReady]);

  return {
    isReady,
    workerCount: workersRef.current.length,
    sendMessage
  };
}

// Hook for batch processing with workers
export function useBatchProcessor<T, R>(
  processingFunction: (batch: T[]) => Promise<R[]>,
  batchSize: number = 100
) {
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);

  const processBatches = useCallback(async (items: T[]): Promise<R[]> => {
    setIsProcessing(true);
    setProgress(0);

    const batches: T[][] = [];
    for (let i = 0; i < items.length; i += batchSize) {
      batches.push(items.slice(i, i + batchSize));
    }

    const results: R[] = [];
    for (let i = 0; i < batches.length; i++) {
      const batchResults = await processingFunction(batches[i]);
      results.push(...batchResults);
      setProgress((i + 1) / batches.length);
    }

    setIsProcessing(false);
    setProgress(1);
    
    return results;
  }, [processingFunction, batchSize]);

  return {
    processBatches,
    isProcessing,
    progress
  };
}