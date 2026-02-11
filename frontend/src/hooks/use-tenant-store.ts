import { useState, useEffect } from 'react';
import api from '@/lib/api';

export interface Tenant {
    id: string;
    name: string;
    address?: string;
    phone?: string;
    created_at: string;
    updated_at: string;
}

export function useTenantStore() {
    const [tenants, setTenants] = useState<Tenant[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    // Fetch tenants from backend
    const fetchTenants = async () => {
        try {
            setIsLoading(true);
            setError(null);
            const response = await api.get('/tenants');
            setTenants(response.data.data || response.data);
        } catch (err: any) {
            setError(err.response?.data?.message || 'Failed to fetch tenants');
            console.error('Error fetching tenants:', err);
        } finally {
            setIsLoading(false);
        }
    };

    // Fetch tenants on mount
    useEffect(() => {
        fetchTenants();
    }, []);

    // Create tenant via API
    const addTenant = async (name: string, address?: string, phone?: string) => {
        try {
            const response = await api.post('/tenants', {
                name,
                address,
                phone,
            });
            const newTenant = response.data;
            setTenants((prev) => [...prev, newTenant]);
            return newTenant;
        } catch (err: any) {
            const errorMsg = err.response?.data?.message || 'Failed to create tenant';
            setError(errorMsg);
            console.error('Error creating tenant:', err);
            throw err;
        }
    };

    // Delete tenant via API
    const deleteTenant = async (id: string) => {
        try {
            await api.delete(`/tenants/${id}`);
            setTenants((prev) => prev.filter((t) => t.id !== id));
        } catch (err: any) {
            const errorMsg = err.response?.data?.message || 'Failed to delete tenant';
            setError(errorMsg);
            console.error('Error deleting tenant:', err);
            throw err;
        }
    };

    // Update tenant via API
    const updateTenant = async (id: string, data: Partial<Tenant>) => {
        try {
            const response = await api.put(`/tenants/${id}`, data);
            setTenants((prev) =>
                prev.map((t) => (t.id === id ? response.data : t))
            );
            return response.data;
        } catch (err: any) {
            const errorMsg = err.response?.data?.message || 'Failed to update tenant';
            setError(errorMsg);
            console.error('Error updating tenant:', err);
            throw err;
        }
    };

    return { tenants, isLoading, error, fetchTenants, addTenant, deleteTenant, updateTenant };
}
