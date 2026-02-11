import { useState, useCallback } from 'react';
import api from '@/lib/api';

export interface Service {
  id: number;
  tenant_id: string;
  name: string;
  prefix: string;
  digit_count: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export const useServices = () => {
  const [services, setServices] = useState<Service[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchServices = useCallback(async (tenantId?: string) => {
    setIsLoading(true);
    setError(null);
    try {
      const params = tenantId ? `?tenant_id=${tenantId}` : '';
      const response = await api.get(`/services${params}`);
      setServices(response.data);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to fetch services');
      console.error('Error fetching services:', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const createService = useCallback(async (data: Omit<Service, 'id' | 'created_at' | 'updated_at'>) => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await api.post('/services', data);
      setServices([...services, response.data]);
      return response.data;
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to create service');
      console.error('Error creating service:', err);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, [services]);

  const updateService = useCallback(async (id: number, data: Partial<Service>) => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await api.put(`/services/${id}`, data);
      setServices(services.map(s => s.id === id ? response.data : s));
      return response.data;
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to update service');
      console.error('Error updating service:', err);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, [services]);

  const deleteService = useCallback(async (id: number) => {
    setIsLoading(true);
    setError(null);
    try {
      await api.delete(`/services/${id}`);
      setServices(services.filter(s => s.id !== id));
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to delete service');
      console.error('Error deleting service:', err);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, [services]);

  return {
    services,
    isLoading,
    error,
    fetchServices,
    createService,
    updateService,
    deleteService,
  };
};
