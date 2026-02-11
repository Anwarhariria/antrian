import { useState, useCallback } from 'react';
import api from '@/lib/api';

export interface Tenant {
  id: number;
  name: string;
  address?: string;
  phone?: string;
  created_at: string;
  updated_at: string;
}

export const useTenants = () => {
  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchTenants = useCallback(async (search?: string) => {
    setIsLoading(true);
    setError(null);
    try {
      const params = search ? `?search=${search}` : '';
      const response = await api.get(`/tenants${params}`);
      setTenants(response.data.data || response.data);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to fetch tenants');
      console.error('Error fetching tenants:', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const getTenant = useCallback(async (id: number) => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await api.get(`/tenants/${id}`);
      return response.data;
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to fetch tenant');
      console.error('Error fetching tenant:', err);
      return null;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const createTenant = useCallback(async (data: Omit<Tenant, 'id' | 'created_at' | 'updated_at'>) => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await api.post('/tenants', data);
      setTenants([...tenants, response.data]);
      return response.data;
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to create tenant');
      console.error('Error creating tenant:', err);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, [tenants]);

  const updateTenant = useCallback(async (id: number, data: Partial<Tenant>) => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await api.put(`/tenants/${id}`, data);
      setTenants(tenants.map(t => t.id === id ? response.data : t));
      return response.data;
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to update tenant');
      console.error('Error updating tenant:', err);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, [tenants]);

  const deleteTenant = useCallback(async (id: number) => {
    setIsLoading(true);
    setError(null);
    try {
      await api.delete(`/tenants/${id}`);
      setTenants(tenants.filter(t => t.id !== id));
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to delete tenant');
      console.error('Error deleting tenant:', err);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, [tenants]);

  return {
    tenants,
    isLoading,
    error,
    fetchTenants,
    getTenant,
    createTenant,
    updateTenant,
    deleteTenant,
  };
};
