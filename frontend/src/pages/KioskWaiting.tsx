import React, { useEffect, useState } from 'react';
import api from '@/lib/api';
import { AlertCircle, Loader } from 'lucide-react';

interface Queue {
  id: string;
  number: string;
  status: string;
  service?: { name: string };
  counter?: { name: string };
  created_at: string;
}

const KioskWaiting = () => {
  const [queues, setQueues] = useState<Queue[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentTime, setCurrentTime] = useState(new Date());

  // Fetch queues every 3 seconds
  useEffect(() => {
    const fetchQueues = async () => {
      try {
        const response = await api.get('/queues');
        // The backend uses pagination, so data is in response.data.data
        const data = response.data.data || [];
        setQueues(data);
        setError(null);
      } catch (err: any) {
        setError(err.response?.data?.message || 'Gagal memuat data');
        console.error('Error fetching queues:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchQueues();
    const interval = setInterval(fetchQueues, 3000);
    return () => clearInterval(interval);
  }, []);

  // Update time every second
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Derived state
  const calledQueues = queues.filter(q => q.status === 'called');
  const waitingQueues = queues.filter(q => q.status === 'waiting');

  const timeString = currentTime.toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" });
  const dateString = currentTime.toLocaleDateString("id-ID", { weekday: "long", year: "numeric", month: "long", day: "numeric" });

  return (
    <div className="flex flex-col min-h-screen bg-slate-50 font-sans text-slate-900 overflow-hidden select-none">
      {/* Header */}
      <header className="flex items-center justify-between bg-white px-8 py-5 shadow-sm border-b border-slate-200 z-10">
        <div className="flex items-center gap-5">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-600 text-white shadow-blue-200 shadow-lg">
            <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="8.5" cy="7" r="4" /><line x1="20" y1="8" x2="20" y2="14" /><line x1="23" y1="11" x2="17" y2="11" /></svg>
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-800 leading-none mb-1">Ruang Tunggu</h1>
            <p className="text-sm font-medium text-slate-500 uppercase tracking-widest">Antrian Pasien</p>
          </div>
        </div>
        <div className="text-right">
          <div className="text-4xl font-bold text-slate-800 tracking-tight leading-none">{timeString}</div>
          <div className="text-sm font-medium text-slate-500 mt-1">{dateString}</div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 p-6 lg:p-8 overflow-hidden">
        {loading ? (
          <div className="h-full flex items-center justify-center">
            <Loader className="h-12 w-12 animate-spin text-blue-600" />
          </div>
        ) : error ? (
          <div className="h-full flex items-center justify-center text-red-500 gap-2">
            <AlertCircle className="h-6 w-6" /> {error}
          </div>
        ) : (
          <div className="grid grid-cols-12 gap-8 h-full">

            {/* Left Column: Sedang Dipanggil / Dilayani */}
            <div className="col-span-12 lg:col-span-8 flex flex-col h-full">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-slate-800 flex items-center gap-3">
                  <span className="flex h-3 w-3 rounded-full bg-green-500 animate-pulse" />
                  Sedang Dipanggil
                </h2>
                <span className="text-sm font-medium text-slate-500 bg-white px-3 py-1 rounded-full border border-slate-200 shadow-sm">
                  Total: {calledQueues.length}
                </span>
              </div>

              {calledQueues.length > 0 ? (
                <div className="grid grid-cols-2 md:grid-cols-2 lg:grid-cols-3 gap-6 auto-rows-min">
                  {calledQueues.map((q) => (
                    <div key={q.id} className="bg-white rounded-2xl p-6 shadow-lg border-l-4 border-blue-600 flex flex-col items-center text-center animate-in zoom-in-50 duration-500">
                      <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Nomor Antrian</p>
                      <p className="text-6xl font-bold text-slate-800 tracking-tighter mb-4">{q.number}</p>
                      <div className="w-full h-px bg-slate-100 mb-4" />
                      <div className="space-y-1">
                        <p className="text-lg font-bold text-blue-600">
                          {(() => {
                            const n = q.counter?.name || "";
                            if (!n) return "-";
                            return n.toLowerCase().match(/^(ruang|loket|poli)/) ? n : `Loket ${n}`;
                          })()}
                        </p>
                        <p className="text-sm text-slate-500 truncate mobile:w-32">{q.service?.name}</p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="flex-1 flex flex-col items-center justify-center bg-white/50 rounded-3xl border-2 border-dashed border-slate-200 text-slate-400">
                  <p className="text-xl font-medium">Belum ada panggilan antrian</p>
                </div>
              )}
            </div>

            {/* Right Column: Antrian Berikutnya */}
            <div className="col-span-12 lg:col-span-4 flex flex-col h-full bg-white rounded-3xl shadow-xl border border-slate-100 overflow-hidden">
              <div className="p-6 border-b border-slate-100 bg-slate-50/50">
                <h2 className="text-xl font-bold text-slate-800">Antrian Berikutnya</h2>
                <p className="text-sm text-slate-500">Segera bersiap</p>
              </div>

              <div className="flex-1 overflow-y-auto p-4 space-y-3 custom-scrollbar">
                {waitingQueues.length > 0 ? (
                  waitingQueues.map((q, i) => (
                    <div key={q.id} className="flex items-center justify-between p-4 rounded-xl bg-white border border-slate-100 shadow-sm hover:shadow-md transition-shadow">
                      <div className="flex items-center gap-4">
                        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-slate-100 text-slate-500 font-bold text-lg">
                          {i + 1}
                        </div>
                        <div>
                          <p className="text-2xl font-bold text-slate-700 leading-none">{q.number}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-50 text-blue-700">
                          Menunggu
                        </span>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="h-40 flex items-center justify-center text-slate-400 text-center px-6">
                    <p>Tidak ada antrian menunggu</p>
                  </div>
                )}
              </div>

              <div className="p-4 bg-slate-50 border-t border-slate-100 text-center text-xs text-slate-400">
                Menampilkan 5 antrian berikutnya
              </div>
            </div>

          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200 py-3 shrink-0">
        <div className="max-w-7xl mx-auto px-6 text-center text-sm font-medium text-slate-500">
          Sistem Antrian Terpadu &copy; 2026 • Melayani dengan Sepenuh Hati
        </div>
      </footer>
    </div>
  );
};

export default KioskWaiting;
