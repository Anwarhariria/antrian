/**
 * API Testing Utilities
 * 
 * Buka browser console dan jalankan:
 * - window.api.login('email@example.com', 'password')
 * - window.api.getServices()
 * - window.api.createQueue(1, 'tenant-id')
 * - dst
 */

import api from '@/lib/api';

export const apiTestingUtils = {
  // Auth
  async login(email: string, password: string) {
    try {
      const response = await api.post('/login', { email, password });
      localStorage.setItem('token', response.data.token);
      console.log('✅ Login success:', response.data);
      return response.data;
    } catch (error) {
      console.error('❌ Login failed:', error);
      throw error;
    }
  },

  async logout() {
    try {
      await api.post('/logout');
      localStorage.removeItem('token');
      console.log('✅ Logged out');
    } catch (error) {
      console.error('❌ Logout failed:', error);
      throw error;
    }
  },

  async getMe() {
    try {
      const response = await api.get('/me');
      console.log('✅ Current user:', response.data);
      return response.data;
    } catch (error) {
      console.error('❌ Get me failed:', error);
      throw error;
    }
  },

  // Services
  async getServices(tenantId?: string) {
    try {
      const url = tenantId ? `/services?tenant_id=${tenantId}` : '/services';
      const response = await api.get(url);
      console.log('✅ Services:', response.data);
      return response.data;
    } catch (error) {
      console.error('❌ Get services failed:', error);
      throw error;
    }
  },

  async createService(data: {
    name: string;
    prefix: string;
    digit_count: number;
    tenant_id: string;
    is_active?: boolean;
  }) {
    try {
      const response = await api.post('/services', data);
      console.log('✅ Service created:', response.data);
      return response.data;
    } catch (error) {
      console.error('❌ Create service failed:', error);
      throw error;
    }
  },

  // Counters
  async getCounters(tenantId?: string) {
    try {
      const url = tenantId ? `/counters?tenant_id=${tenantId}` : '/counters';
      const response = await api.get(url);
      console.log('✅ Counters:', response.data);
      return response.data;
    } catch (error) {
      console.error('❌ Get counters failed:', error);
      throw error;
    }
  },

  async createCounter(data: {
    name: string;
    tenant_id: string;
    service_id?: number;
    is_active?: boolean;
    is_open?: boolean;
  }) {
    try {
      const response = await api.post('/counters', data);
      console.log('✅ Counter created:', response.data);
      return response.data;
    } catch (error) {
      console.error('❌ Create counter failed:', error);
      throw error;
    }
  },

  // Queues
  async getQueues(filters?: { tenant_id?: string; status?: string; service_id?: string }) {
    try {
      const params = new URLSearchParams();
      if (filters?.tenant_id) params.append('tenant_id', filters.tenant_id);
      if (filters?.status) params.append('status', filters.status);
      if (filters?.service_id) params.append('service_id', filters.service_id);

      const response = await api.get(`/queues?${params.toString()}`);
      console.log('✅ Queues:', response.data);
      return response.data;
    } catch (error) {
      console.error('❌ Get queues failed:', error);
      throw error;
    }
  },

  async createQueue(serviceId: number, tenantId: string) {
    try {
      const response = await api.post('/queues', {
        service_id: serviceId,
        tenant_id: tenantId,
      });
      console.log('✅ Queue created:', response.data);
      return response.data;
    } catch (error) {
      console.error('❌ Create queue failed:', error);
      throw error;
    }
  },

  async callQueue(queueId: number, counterId: number) {
    try {
      const response = await api.post(`/queues/${queueId}/call`, {
        counter_id: counterId,
      });
      console.log('✅ Queue called:', response.data);
      return response.data;
    } catch (error) {
      console.error('❌ Call queue failed:', error);
      throw error;
    }
  },

  async completeQueue(queueId: number) {
    try {
      const response = await api.post(`/queues/${queueId}/complete`);
      console.log('✅ Queue completed:', response.data);
      return response.data;
    } catch (error) {
      console.error('❌ Complete queue failed:', error);
      throw error;
    }
  },

  async skipQueue(queueId: number) {
    try {
      const response = await api.post(`/queues/${queueId}/skip`);
      console.log('✅ Queue skipped:', response.data);
      return response.data;
    } catch (error) {
      console.error('❌ Skip queue failed:', error);
      throw error;
    }
  },

  async getNextQueue(tenantId?: string, serviceId?: string) {
    try {
      const params = new URLSearchParams();
      if (tenantId) params.append('tenant_id', tenantId);
      if (serviceId) params.append('service_id', serviceId);

      const response = await api.get(`/queues/next?${params.toString()}`);
      console.log('✅ Next queue:', response.data);
      return response.data;
    } catch (error) {
      console.error('❌ Get next queue failed:', error);
      throw error;
    }
  },

  async getCurrentQueues(tenantId?: string) {
    try {
      const url = tenantId ? `/queues/current?tenant_id=${tenantId}` : '/queues/current';
      const response = await api.get(url);
      console.log('✅ Current queues:', response.data);
      return response.data;
    } catch (error) {
      console.error('❌ Get current queues failed:', error);
      throw error;
    }
  },

  // Tenants
  async getTenants() {
    try {
      const response = await api.get('/tenants');
      console.log('✅ Tenants:', response.data);
      return response.data;
    } catch (error) {
      console.error('❌ Get tenants failed:', error);
      throw error;
    }
  },

  async getTenant(id: number) {
    try {
      const response = await api.get(`/tenants/${id}`);
      console.log('✅ Tenant:', response.data);
      return response.data;
    } catch (error) {
      console.error('❌ Get tenant failed:', error);
      throw error;
    }
  },

  async createTenant(data: {
    name: string;
    address?: string;
    phone?: string;
  }) {
    try {
      const response = await api.post('/tenants', data);
      console.log('✅ Tenant created:', response.data);
      return response.data;
    } catch (error) {
      console.error('❌ Create tenant failed:', error);
      throw error;
    }
  },

  // Utilities
  getToken() {
    const token = localStorage.getItem('token');
    console.log('Token:', token ? token.substring(0, 20) + '...' : 'Not set');
    return token;
  },

  clearToken() {
    localStorage.removeItem('token');
    console.log('✅ Token cleared');
  },

  logStorageInfo() {
    console.log('📦 LocalStorage Info:');
    console.log('  Token exists:', !!localStorage.getItem('token'));
    console.log('  All items:', { ...localStorage });
  },
};

// Export ke window untuk akses di console
if (typeof window !== 'undefined') {
  (window as any).api = apiTestingUtils;
}

export default apiTestingUtils;
