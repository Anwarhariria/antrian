import { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useQueues } from '@/hooks/use-queues';
import { useServices } from '@/hooks/use-services';
import { useCounters } from '@/hooks/use-counters';

/**
 * Complete Example Component
 * Menunjukkan cara menggunakan semua custom hooks
 */

export default function AdminDashboard() {
  const { user, logout } = useAuth();
  const [tenantId, setTenantId] = useState<string>('');

  // Services
  const {
    services,
    isLoading: servicesLoading,
    error: servicesError,
    fetchServices,
    createService,
  } = useServices();

  // Counters
  const {
    counters,
    isLoading: countersLoading,
    error: countersError,
    fetchCounters,
    updateCounter,
  } = useCounters();

  // Queues
  const {
    queues,
    isLoading: queuesLoading,
    error: queuesError,
    fetchQueues,
    callQueue,
    completeQueue,
    getCurrentQueues,
  } = useQueues();

  // Initialize
  useEffect(() => {
    if (user?.tenant_id) {
      setTenantId(user.tenant_id);
      fetchServices(user.tenant_id);
      fetchCounters(user.tenant_id);
      fetchQueues({ tenant_id: user.tenant_id });
    }
  }, [user?.tenant_id, fetchServices, fetchCounters, fetchQueues]);

  // Polling untuk queue updates
  useEffect(() => {
    if (!tenantId) return;

    const interval = setInterval(() => {
      fetchQueues({ tenant_id: tenantId });
    }, 5000); // Update setiap 5 detik

    return () => clearInterval(interval);
  }, [tenantId, fetchQueues]);

  const handleCreateService = async () => {
    try {
      const newService = await createService({
        tenant_id: tenantId,
        name: 'New Service',
        prefix: 'X',
        digit_count: 3,
        is_active: true,
      });
      console.log('Service created:', newService);
      fetchServices(tenantId);
    } catch (error) {
      console.error('Error creating service:', error);
    }
  };

  const handleCallQueue = async (queueId: number, counterId: number) => {
    try {
      const called = await callQueue(queueId, counterId);
      console.log('Queue called:', called);
      // Refresh current queues
      getCurrentQueues(tenantId);
    } catch (error) {
      console.error('Error calling queue:', error);
    }
  };

  const handleCompleteQueue = async (queueId: number) => {
    try {
      await completeQueue(queueId);
      console.log('Queue completed');
      fetchQueues({ tenant_id: tenantId });
    } catch (error) {
      console.error('Error completing queue:', error);
    }
  };

  const handleToggleCounter = async (counter: any) => {
    try {
      await updateCounter(counter.id, {
        is_open: !counter.is_open,
      });
      fetchCounters(tenantId);
    } catch (error) {
      console.error('Error updating counter:', error);
    }
  };

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold">Dashboard Admin</h1>
          <p className="text-gray-600">Welcome, {user?.name}</p>
        </div>
        <button
          onClick={logout}
          className="bg-red-500 text-white px-4 py-2 rounded hover:bg-red-600"
        >
          Logout
        </button>
      </div>

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Services Panel */}
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-xl font-bold mb-4">Layanan</h2>
          {servicesLoading && <p className="text-gray-500">Loading...</p>}
          {servicesError && <p className="text-red-500">Error: {servicesError}</p>}
          <div className="space-y-2 max-h-96 overflow-y-auto">
            {services.map(service => (
              <div key={service.id} className="p-2 bg-gray-50 rounded">
                <div className="font-semibold">{service.name}</div>
                <div className="text-sm text-gray-600">
                  {service.prefix} - {service.digit_count} digits
                </div>
                <div className={`text-xs ${service.is_active ? 'text-green-600' : 'text-gray-400'}`}>
                  {service.is_active ? 'Active' : 'Inactive'}
                </div>
              </div>
            ))}
          </div>
          <button
            onClick={handleCreateService}
            className="w-full mt-4 bg-blue-500 text-white py-2 rounded hover:bg-blue-600"
          >
            + Tambah Layanan
          </button>
        </div>

        {/* Counters Panel */}
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-xl font-bold mb-4">Loket</h2>
          {countersLoading && <p className="text-gray-500">Loading...</p>}
          {countersError && <p className="text-red-500">Error: {countersError}</p>}
          <div className="space-y-2 max-h-96 overflow-y-auto">
            {counters.map(counter => (
              <div key={counter.id} className="p-2 bg-gray-50 rounded">
                <div className="font-semibold">{counter.name}</div>
                {counter.service && (
                  <div className="text-sm text-gray-600">{counter.service.name}</div>
                )}
                <div className="flex gap-2 mt-2">
                  <button
                    onClick={() => handleToggleCounter(counter)}
                    className={`flex-1 py-1 text-xs rounded text-white ${
                      counter.is_open ? 'bg-green-500' : 'bg-gray-400'
                    }`}
                  >
                    {counter.is_open ? 'Open' : 'Closed'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Queue Stats Panel */}
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-xl font-bold mb-4">Statistik Antrian</h2>
          <div className="space-y-3">
            <div className="p-3 bg-blue-50 rounded">
              <div className="text-gray-600 text-sm">Total Antrian</div>
              <div className="text-2xl font-bold">{queues.length}</div>
            </div>
            <div className="p-3 bg-yellow-50 rounded">
              <div className="text-gray-600 text-sm">Menunggu</div>
              <div className="text-2xl font-bold">
                {queues.filter(q => q.status === 'waiting').length}
              </div>
            </div>
            <div className="p-3 bg-green-50 rounded">
              <div className="text-gray-600 text-sm">Selesai</div>
              <div className="text-2xl font-bold">
                {queues.filter(q => q.status === 'completed').length}
              </div>
            </div>
            <div className="p-3 bg-red-50 rounded">
              <div className="text-gray-600 text-sm">Dilewati</div>
              <div className="text-2xl font-bold">
                {queues.filter(q => q.status === 'skipped').length}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Queues List */}
      <div className="mt-6 bg-white rounded-lg shadow p-6">
        <h2 className="text-xl font-bold mb-4">Daftar Antrian</h2>
        {queuesLoading && <p className="text-gray-500">Loading...</p>}
        {queuesError && <p className="text-red-500">Error: {queuesError}</p>}

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-100">
              <tr>
                <th className="p-2 text-left">No. Antrian</th>
                <th className="p-2 text-left">Layanan</th>
                <th className="p-2 text-left">Status</th>
                <th className="p-2 text-left">Loket</th>
                <th className="p-2 text-left">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {queues.map(queue => (
                <tr key={queue.id} className="border-t">
                  <td className="p-2 font-semibold">{queue.number}</td>
                  <td className="p-2">{queue.service?.name || '-'}</td>
                  <td className="p-2">
                    <span className={`px-2 py-1 rounded text-xs font-semibold ${
                      queue.status === 'waiting' ? 'bg-yellow-100 text-yellow-800' :
                      queue.status === 'called' ? 'bg-blue-100 text-blue-800' :
                      queue.status === 'completed' ? 'bg-green-100 text-green-800' :
                      'bg-red-100 text-red-800'
                    }`}>
                      {queue.status}
                    </span>
                  </td>
                  <td className="p-2">{queue.counter?.name || '-'}</td>
                  <td className="p-2 space-x-2">
                    {queue.status === 'waiting' && (
                      <button
                        onClick={() => handleCallQueue(queue.id, counters[0]?.id || 1)}
                        className="bg-blue-500 text-white px-3 py-1 rounded text-xs hover:bg-blue-600"
                      >
                        Panggil
                      </button>
                    )}
                    {queue.status === 'called' && (
                      <>
                        <button
                          onClick={() => handleCompleteQueue(queue.id)}
                          className="bg-green-500 text-white px-3 py-1 rounded text-xs hover:bg-green-600"
                        >
                          Selesai
                        </button>
                      </>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Testing Instructions */}
      <div className="mt-6 bg-blue-50 border-l-4 border-blue-500 p-4 rounded">
        <h3 className="font-bold text-blue-900">💡 Tip: Test API dari Console</h3>
        <p className="text-blue-800 text-sm mt-2">
          Buka browser console (F12) dan gunakan: <code className="bg-blue-100 px-2">window.api.getQueues()</code>
        </p>
      </div>
    </div>
  );
}
