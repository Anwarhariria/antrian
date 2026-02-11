import { useState, useCallback } from 'react';
import api from '@/lib/api';

export interface User {
  id: number;
  name: string;
  email: string;
  role: 'super_admin' | 'admin' | 'operator';
  tenant_id?: string;
  created_at: string;
  updated_at: string;
  tenant?: {
    id: string;
    name: string;
  };
}

export const useUsers = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchUsers = useCallback(async (tenantId?: string) => {
    setIsLoading(true);
    setError(null);
    try {
      const params = tenantId ? `?tenant_id=${tenantId}` : '';
      const response = await api.get(`/users${params}`);
      setUsers(response.data.data || response.data);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to fetch users');
      console.error('Error fetching users:', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const createUser = useCallback(async (data: {
    name: string;
    email: string;
    password: string;
    role: 'admin' | 'operator';
    tenant_id?: string;
  }) => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await api.post('/users', data);
      setUsers([...users, response.data]);
      return response.data;
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to create user');
      console.error('Error creating user:', err);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, [users]);

  const updateUser = useCallback(async (id: number, data: Partial<User>) => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await api.put(`/users/${id}`, data);
      setUsers(users.map(u => u.id === id ? response.data : u));
      return response.data;
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to update user');
      console.error('Error updating user:', err);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, [users]);

  const deleteUser = useCallback(async (id: number) => {
    setIsLoading(true);
    setError(null);
    try {
      await api.delete(`/users/${id}`);
      setUsers(users.filter(u => u.id !== id));
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to delete user');
      console.error('Error deleting user:', err);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, [users]);

  return {
    users,
    isLoading,
    error,
    fetchUsers,
    createUser,
    updateUser,
    deleteUser,
  };
};
