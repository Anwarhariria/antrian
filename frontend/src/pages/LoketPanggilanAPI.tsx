import { useEffect } from 'react';
import { useQueues } from '@/hooks/use-queues';
import { useCounters } from '@/hooks/use-counters';
import { useAuth } from '@/contexts/AuthContext';

export default function LoketPanggilanPage() {
  const { user } = useAuth();
  const { 
    callQueue, 
    getCurrentQueues, 
    completeQueue, 
    skipQueue,
    isLoading, 
    error 
  } = useQueues();
  const { counters, fetchCounters } = useCounters();

  useEffect(() => {
    if (user?.tenant_id) {
      fetchCounters(user.tenant_id);
    }
  }, [user?.tenant_id, fetchCounters]);

  useEffect(() => {
    // Polling current queues setiap 5 detik
    const interval = setInterval(() => {
      if (user?.tenant_id) {
        getCurrentQueues(user.tenant_id);
      }
    }, 5000);

    return () => clearInterval(interval);
  }, [user?.tenant_id, getCurrentQueues]);

  const handleCallQueue = async (queueId: number, counterId: number) => {
    try {
      const calledQueue = await callQueue(queueId, counterId);
      console.log('Queue called:', calledQueue);
    } catch (err) {
      console.error('Failed to call queue:', err);
    }
  };

  const handleComplete = async (queueId: number) => {
    try {
      await completeQueue(queueId);
      console.log('Queue completed');
    } catch (err) {
      console.error('Failed to complete queue:', err);
    }
  };

  const handleSkip = async (queueId: number) => {
    try {
      await skipQueue(queueId);
      console.log('Queue skipped');
    } catch (err) {
      console.error('Failed to skip queue:', err);
    }
  };

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-6">Panel Loket Panggilan</h1>

      {error && <div className="bg-red-100 text-red-700 p-3 rounded mb-4">{error}</div>}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {counters.map(counter => (
          <div key={counter.id} className="border rounded-lg p-4">
            <h2 className="text-lg font-semibold mb-4">{counter.name}</h2>
            <div className="space-y-2">
              <p>Status: <span className={counter.is_open ? 'text-green-600' : 'text-red-600'}>
                {counter.is_open ? 'Buka' : 'Tutup'}
              </span></p>
              {counter.service && <p>Layanan: {counter.service.name}</p>}
            </div>
          </div>
        ))}
      </div>

      <div className="mt-8">
        <h2 className="text-xl font-bold mb-4">Antrian Terpanggil</h2>
        {isLoading && <p>Loading...</p>}
        {/* List of called queues */}
      </div>
    </div>
  );
}
