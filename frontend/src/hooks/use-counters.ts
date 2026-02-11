import { useState, useCallback } from 'react';
import api from '@/lib/api';

export interface Counter {
  id: number;
  tenant_id: string;
  service_id?: number;
  name: string;
  is_active: boolean;
  is_open: boolean;
  created_at: string;
  updated_at: string;
  service?: any;
}

export const useCounters = () => {
  const [counters, setCounters] = useState<Counter[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchCounters = useCallback(async (tenantId?: string) => {
    setIsLoading(true);
    setError(null);
    try {
      const params = tenantId ? `?tenant_id=${tenantId}` : '';
      const response = await api.get(`/counters${params}`);
      setCounters(response.data);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to fetch counters');
      console.error('Error fetching counters:', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const createCounter = useCallback(async (data: Omit<Counter, 'id' | 'created_at' | 'updated_at'>) => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await api.post('/counters', data);
      setCounters([...counters, response.data]);
      return response.data;
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to create counter');
      console.error('Error creating counter:', err);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, [counters]);

  const updateCounter = useCallback(async (id: number, data: Partial<Counter>) => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await api.put(`/counters/${id}`, data);
      setCounters(counters.map(c => c.id === id ? response.data : c));
      return response.data;
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to update counter');
      console.error('Error updating counter:', err);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, [counters]);

  const deleteCounter = useCallback(async (id: number) => {
    setIsLoading(true);
    setError(null);
    try {
      await api.delete(`/counters/${id}`);
      setCounters(counters.filter(c => c.id !== id));
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to delete counter');
      console.error('Error deleting counter:', err);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, [counters]);

  return {
    counters,
    isLoading,
    error,
    fetchCounters,
    createCounter,
    updateCounter,
    deleteCounter,
  };
};
