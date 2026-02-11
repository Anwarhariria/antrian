import { useQueue } from "@/contexts/QueueContext";
import { getServiceName, getCounterName } from "@/data/queue-data";
import { useSearchParams } from "react-router-dom";
import { useEffect, useMemo } from "react";
import { useAuth } from "@/contexts/AuthContext";

export default function KioskDisplay() {
  const { queues, services, counters, getInstitution } = useQueue();
  const { user } = useAuth();
  const [searchParams] = useSearchParams();

  // Use tenantId from URL, or fallback to authenticated user's tenantId
  const tenantId = searchParams.get("tenantId") || user?.tenant_id || user?.tenant?.id;

  const institution = useMemo(() => getInstitution(tenantId || ""), [getInstitution, tenantId]);

  // Filter data based on tenantId
  // If no tenantId is provided, show nothing or error (for now we just show empty)
  const tenantQueues = useMemo(() => queues.filter(q => q.tenantId === tenantId), [queues, tenantId]);
  const tenantCounters = useMemo(() => counters.filter(c => c.tenantId === tenantId), [counters, tenantId]);
  const tenantServices = useMemo(() => services.filter(s => s.tenantId === tenantId), [services, tenantId]);

  const calledQueues = tenantQueues.filter((q) => q.status === "called");

  if (!tenantId) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100">
        <div className="text-center p-8 bg-white rounded-lg shadow-lg">
          <h1 className="text-2xl font-bold text-red-500 mb-2">Error Konfigurasi</h1>
          <p className="text-gray-600">ID Tenant tidak ditemukan. Pastikan URL mengandung parameter ?tenantId=...</p>
        </div>
      </div>
    );
  }

  // Helper to format date
  const timeString = new Date().toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" });
  const dateString = new Date().toLocaleDateString("id-ID", { weekday: "long", year: "numeric", month: "long", day: "numeric" });

  const [mainQueue, ...otherQueues] = calledQueues;

  return (
    <div className="flex flex-col min-h-screen bg-slate-50 font-sans text-slate-900 overflow-hidden select-none">
      {/* Header */}
      <header className="flex items-center justify-between bg-white px-8 py-5 shadow-sm border-b border-slate-200 z-10">
        <div className="flex items-center gap-5">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-600 text-white shadow-blue-200 shadow-lg">
            <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M6 18h8" /><path d="M3 22h18" /><path d="M14 2 6 18" /><path d="M4 6h16" /><path d="M16 6v12" /><path d="M8 6v4" /></svg>
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-800 leading-none mb-1">{institution.name || "Instansi Terpadu"}</h1>
            <p className="text-sm font-medium text-slate-500 uppercase tracking-widest">{institution.address || "Jl. Layanan Publik No. 1"}</p>
          </div>
        </div>
        <div className="text-right">
          <div className="text-4xl font-bold text-slate-800 tracking-tight leading-none">{timeString}</div>
          <div className="text-sm font-medium text-slate-500 mt-1">{dateString}</div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 p-6 lg:p-10 overflow-hidden relative">
        <div className="grid grid-cols-12 gap-8 h-full">

          {/* Left Col: Main Active Number */}
          <div className="col-span-12 lg:col-span-5 flex flex-col h-full">
            {mainQueue ? (
              <div className="relative flex-1 flex flex-col items-center justify-center bg-gradient-to-br from-blue-600 to-indigo-700 text-white rounded-3xl shadow-2xl overflow-hidden p-10 text-center animate-in fade-in slide-in-from-left-4 duration-700">
                {/* Decorative Background */}
                <div className="absolute top-0 left-0 w-full h-full opacity-10 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAiIGhlaWdodD0iMjAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGNpcmNsZSBjeD0iMSIgY3k9IjEiIHI9IjEiIGZpbGw9IiNmZmYiLz48L3N2Zz4=')] [mask-image:linear-gradient(to_bottom,white,transparent)]" />

                <div className="relative z-10 w-full">
                  <p className="text-xl font-medium text-blue-100 uppercase tracking-[0.2em] mb-4">Nomor Antrian</p>
                  <div className="text-[10rem] lg:text-[12rem] font-bold leading-none tracking-tighter mb-8 drop-shadow-xl">{mainQueue.number}</div>

                  <div className="w-full h-px bg-white/20 mb-8" />

                  <div className="space-y-2">
                    <div className="text-4xl lg:text-5xl font-bold tracking-tight">
                      {((n) => n.toLowerCase().match(/^(ruang|loket|poli)/) ? n : `Ruang ${n}`)(counters.find(c => c.id === mainQueue.counterId)?.name || '1')}
                    </div>
                    <div className="text-xl text-blue-200 font-medium">
                      {services.find(s => s.id === mainQueue.serviceId)?.name || 'Layanan Umum'}
                    </div>
                  </div>
                </div>

                {/* Pulse Indicator */}
                <div className="absolute top-8 right-8">
                  <span className="relative flex h-4 w-4">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-4 w-4 bg-green-400 border-2 border-blue-600"></span>
                  </span>
                </div>
              </div>
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center bg-white rounded-3xl shadow-xl border border-slate-100 text-slate-300">
                <div className="w-24 h-24 rounded-full bg-slate-50 flex items-center justify-center mb-6">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-slate-300" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 12h.01M12 12h.01M19 12h.01M6 12a1 1 0 11-2 0 1 1 0 012 0zm7 0a1 1 0 11-2 0 1 1 0 012 0zm7 0a1 1 0 11-2 0 1 1 0 012 0z" /></svg>
                </div>
                <p className="text-2xl font-medium text-slate-400">Menunggu Antrian...</p>
              </div>
            )}
          </div>

          {/* Right Col: Grid of Other Numbers */}
          <div className="col-span-12 lg:col-span-7 h-full">
            {otherQueues.length > 0 ? (
              <div className="grid grid-cols-2 gap-6 h-full auto-rows-fr content-start">
                {otherQueues.slice(0, 4).map((q) => (
                  <div key={q.id} className="bg-white rounded-2xl shadow-lg border border-slate-100 p-6 flex flex-col items-center justify-center text-center animate-in zoom-in-50 duration-500">
                    <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Nomor Antrian</p>
                    <p className="text-6xl font-bold text-slate-800 tracking-tighter mb-3">{q.number}</p>
                    <div className="w-16 h-1 bg-slate-100 rounded-full mb-3" />
                    <p className="text-xl font-bold text-slate-700">
                      {((n) => n.toLowerCase().match(/^(ruang|loket|poli)/) ? n : `Ruang ${n}`)(counters.find(c => c.id === q.counterId)?.name || '1')}
                    </p>
                    <p className="text-sm text-slate-500">
                      {services.find(s => s.id === q.serviceId)?.name}
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="h-full flex items-center justify-center bg-slate-100/50 rounded-3xl border-2 border-dashed border-slate-200">
                <p className="text-slate-400 font-medium">Antrian sebelumnya akan muncul di sini</p>
              </div>
            )}
          </div>

        </div>
      </main>

      {/* Footer / Running Text */}
      <footer className="bg-white border-t border-slate-200 py-3 shrink-0">
        <div className="max-w-7xl mx-auto px-6 text-center text-sm font-medium text-slate-500">
          Sistem Antrian Terpadu &copy; 2026 • Melayani dengan Sepenuh Hati
        </div>
      </footer>
    </div>
  );
}
