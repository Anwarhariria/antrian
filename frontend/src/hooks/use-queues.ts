import { useState, useCallback } from 'react';
import api from '@/lib/api';

export interface Queue {
  id: number;
  tenant_id: string;
  service_id: number;
  counter_id?: number;
  number: string;
  status: 'waiting' | 'called' | 'completed' | 'skipped';
  called_at?: string;
  created_at: string;
  updated_at: string;
  service?: any;
  counter?: any;
}

export const useQueues = () => {
  const [queues, setQueues] = useState<Queue[]>([]);
  const [currentQueue, setCurrentQueue] = useState<Queue | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchQueues = useCallback(async (filters?: { tenant_id?: string; status?: string; service_id?: string }) => {
    setIsLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      if (filters?.tenant_id) params.append('tenant_id', filters.tenant_id);
      if (filters?.status) params.append('status', filters.status);
      if (filters?.service_id) params.append('service_id', filters.service_id);
      
      const response = await api.get(`/queues?${params.toString()}`);
      setQueues(response.data.data || response.data);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to fetch queues');
      console.error('Error fetching queues:', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const createQueue = useCallback(async (data: { service_id: number; tenant_id?: string }) => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await api.post('/queues', data);
      setQueues([...queues, response.data]);
      return response.data;
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to create queue');
      console.error('Error creating queue:', err);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, [queues]);

  const getNextQueue = useCallback(async (tenantId?: string, serviceId?: string) => {
    setIsLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      if (tenantId) params.append('tenant_id', tenantId);
      if (serviceId) params.append('service_id', serviceId);
      
      const response = await api.get(`/queues/next?${params.toString()}`);
      return response.data;
    } catch (err: any) {
      if (err.response?.status !== 404) {
        setError(err.response?.data?.message || 'Failed to get next queue');
        console.error('Error getting next queue:', err);
      }
      return null;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const getCurrentQueues = useCallback(async (tenantId?: string) => {
    setIsLoading(true);
    setError(null);
    try {
      const params = tenantId ? `?tenant_id=${tenantId}` : '';
      const response = await api.get(`/queues/current${params}`);
      return response.data;
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to get current queues');
      console.error('Error getting current queues:', err);
      return [];
    } finally {
      setIsLoading(false);
    }
  }, []);

  const callQueue = useCallback(async (id: number, counterId: number) => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await api.post(`/queues/${id}/call`, { counter_id: counterId });
      setQueues(queues.map(q => q.id === id ? response.data : q));
      setCurrentQueue(response.data);
      return response.data;
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to call queue');
      console.error('Error calling queue:', err);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, [queues]);

  const completeQueue = useCallback(async (id: number) => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await api.post(`/queues/${id}/complete`);
      setQueues(queues.map(q => q.id === id ? response.data : q));
      return response.data;
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to complete queue');
      console.error('Error completing queue:', err);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, [queues]);

  const skipQueue = useCallback(async (id: number) => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await api.post(`/queues/${id}/skip`);
      setQueues(queues.map(q => q.id === id ? response.data : q));
      return response.data;
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to skip queue');
      console.error('Error skipping queue:', err);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, [queues]);

  const deleteQueue = useCallback(async (id: number) => {
    setIsLoading(true);
    setError(null);
    try {
      await api.delete(`/queues/${id}`);
      setQueues(queues.filter(q => q.id !== id));
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to delete queue');
      console.error('Error deleting queue:', err);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, [queues]);

  return {
    queues,
    currentQueue,
    isLoading,
    error,
    fetchQueues,
    createQueue,
    getNextQueue,
    getCurrentQueues,
    callQueue,
    completeQueue,
    skipQueue,
    deleteQueue,
  };
};
