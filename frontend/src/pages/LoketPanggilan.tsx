import { useState, useEffect } from "react";
import api from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn, speak, formatQueueNumberForSpeech } from "@/lib/utils";
import { Phone, Users, CheckCircle, Clock, Building2, Loader, AlertCircle, RefreshCw, SkipForward } from "lucide-react";

interface Counter {
  id: string;
  name: string;
  service_id: string;
  is_open?: boolean;
  tenant_id?: string;
}

interface Service {
  id: string;
  name: string;
}

interface Queue {
  id: string;
  number: string;
  status: string;
  service_id: string;
  counter_id?: string;
  created_at: string;
}

export default function LoketPanggilan() {
  const [counters, setCounters] = useState<Counter[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [queues, setQueues] = useState<Queue[]>([]);
  const [selectedCounter, setSelectedCounter] = useState<string>("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [calling, setCalling] = useState(false);

  // Fetch data on mount
  useEffect(() => {
    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [countersRes, servicesRes, queuesRes] = await Promise.all([
        api.get("/counters"),
        api.get("/services"),
        api.get("/queues"),
      ]);

      const countersList = countersRes.data.data || countersRes.data;
      const servicesList = servicesRes.data.data || servicesRes.data;
      const queuesList = queuesRes.data.data || queuesRes.data;

      console.log("Counters Data:", countersList);
      console.log("Services Data:", servicesList);
      console.log("Queues Data:", queuesList);

      setCounters(countersList);
      setServices(servicesList);
      setQueues(queuesList);

      if (countersList.length > 0 && !selectedCounter) {
        setSelectedCounter(countersList[0].id);
      }
      setError(null);
    } catch (err: unknown) {
      const errorMessage = err instanceof Error && 'response' in err
        ? (err as { response?: { data?: { message?: string } } }).response?.data?.message
        : undefined;
      setError(errorMessage || "Gagal memuat data");
      console.error("Error fetching data:", err);
    } finally {
      setLoading(false);
    }
  };

  const counter = counters.find((c) => c.id === selectedCounter);
  const serviceName = counter ? services.find((s) => s.id === counter.service_id)?.name : "";

  const currentCalled = queues.find(
    (q) => q.counter_id === selectedCounter && q.status === "called"
  );

  const waitingQueues = counter
    ? queues.filter((q) => q.service_id === counter.service_id && q.status === "waiting")
    : [];

  const todayTotal = queues.length;
  const todayDone = queues.filter((q) => q.status === "completed").length;
  const todayWaiting = queues.filter((q) => q.status === "waiting").length;
  const todaySkipped = queues.filter((q) => q.status === "skipped").length;

  const handleCallNext = async () => {
    if (!counter || waitingQueues.length === 0) return;

    try {
      setCalling(true);
      const nextQueue = waitingQueues[0];
      await api.post(`/queues/${nextQueue.id}/call`, { counter_id: counter.id });

      // Speak the queue number
      const spokenNumber = formatQueueNumberForSpeech(nextQueue.number);
      const counterName = counter.name || "Loket";
      const spokenCounter = counterName.toLowerCase().startsWith('ruang') || counterName.toLowerCase().startsWith('poli')
        ? counterName
        : `Loket ${counterName}`;

      speak(`Nomor antrian, ${spokenNumber}, silakan ke ${spokenCounter}`);

      await fetchData();
    } catch (err: unknown) {
      console.error("Error calling queue:", err);
      let errorMessage = "Gagal memanggil antrian";

      if (err instanceof Error) {
        // Check for axios error response
        const axiosError = err as { response?: { data?: { message?: string } } };
        if (axiosError.response?.data?.message) {
          errorMessage = axiosError.response.data.message;
        } else {
          errorMessage = err.message;
        }
      }

      alert(errorMessage);
    } finally {
      setCalling(false);
    }
  };

  const toggleCounterStatus = async () => {
    if (!counter) return;

    try {
      const newStatus = !counter.is_open;
      await api.put(`/counters/${counter.id}`, { is_open: newStatus });
      await fetchData();
    } catch (err: unknown) {
      const errorMessage = err instanceof Error && 'response' in err
        ? (err as { response?: { data?: { message?: string } } }).response?.data?.message
        : undefined;
      alert(errorMessage || "Gagal mengubah status loket");
      console.error("Error toggling counter:", err);
    }
  };

  return (
    <div className="flex flex-col h-full bg-slate-50/50 p-6 gap-6">

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">Dashboard Admin</h1>
          <p className="text-slate-500 mt-1">Kelola loket dan pantau antrian secara real-time</p>
        </div>
        <Button
          onClick={fetchData}
          variant="outline"
          className="gap-2 border-slate-200 hover:bg-slate-50"
          disabled={loading}
        >
          <RefreshCw className={cn("h-4 w-4", loading && "animate-spin")} />
          Refresh
        </Button>
      </div>

      {error && (
        <div className="flex items-center gap-2 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700 animate-in fade-in slide-in-from-top-1">
          <AlertCircle className="h-5 w-5 flex-shrink-0" />
          <span className="flex-1">{error}</span>
          <button onClick={fetchData} className="underline font-semibold hover:text-red-800">
            Coba Lagi
          </button>
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <Loader className="h-8 w-8 animate-spin text-blue-600" />
          <span className="ml-3 text-slate-600 font-medium">Memuat data...</span>
        </div>
      ) : (
        <>
          {/* 4 Loket Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {counters.map((counter) => {
              const queueCount = queues.filter(q => q.service_id === counter.service_id && q.status === 'waiting').length;
              const isActive = selectedCounter === counter.id;

              return (
                <Card
                  key={counter.id}
                  onClick={() => setSelectedCounter(counter.id)}
                  className={cn(
                    "cursor-pointer transition-all border-2 hover:shadow-md",
                    isActive
                      ? "border-blue-600 bg-blue-50/50 ring-2 ring-blue-600/20"
                      : "border-slate-200 hover:border-blue-300"
                  )}
                >
                  <CardContent className="p-4">
                    <div className="flex justify-between items-start mb-3">
                      <h4 className="font-bold text-base text-slate-800">
                        {counter.name}
                      </h4>
                      <Badge variant={counter.is_open ? "default" : "secondary"} className="text-xs">
                        {counter.is_open ? "Buka" : "Tutup"}
                      </Badge>
                    </div>
                    <p className="text-xs text-slate-500 mb-2">
                      {services.find((s) => s.id === counter.service_id)?.name || 'Umum'}
                    </p>
                    <div className="flex items-center gap-1 text-xs text-slate-400">
                      <Users className="w-3 h-3" />
                      <span>{queueCount} menunggu</span>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          {/* Main Content */}
          <div className="grid grid-cols-12 gap-6">

            {/* Left: Panggilan Saat Ini */}
            <div className="col-span-12 lg:col-span-5 space-y-4">
              <Card className="border-2 border-slate-200 shadow-md">
                <CardHeader className="pb-3">
                  <CardTitle className="text-base flex items-center gap-2">
                    <Phone className="w-5 h-5 text-blue-600" />
                    Panggilan Saat Ini
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {currentCalled ? (
                    <div className="text-center py-8 border-y border-slate-100">
                      <div className="text-xs text-slate-400 mb-3 uppercase tracking-wider font-semibold">Nomor Antrian</div>
                      <div className="text-7xl font-black text-blue-600 mb-3 tabular-nums">{currentCalled.number}</div>
                      <div className="text-sm text-slate-600 font-medium">{counter?.name}</div>
                      <div className="text-xs text-slate-400 mt-1">{serviceName}</div>
                    </div>
                  ) : (
                    <div className="text-center py-12 text-slate-400">
                      <Clock className="w-12 h-12 mx-auto mb-3 opacity-50" />
                      <p className="text-sm">Menunggu Panggilan...</p>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Status & Control */}
              <Card className="border-l-4 border-l-blue-600">
                <CardContent className="p-4">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className={cn(
                          "w-3 h-3 rounded-full",
                          counter?.is_open ? "bg-green-500 animate-pulse" : "bg-slate-300"
                        )} />
                        <div>
                          <p className="font-semibold text-slate-800 text-sm">Status Loket</p>
                          <p className="text-xs text-slate-500">
                            {counter ? counter.name : 'Pilih loket'}
                          </p>
                        </div>
                      </div>
                      <Button
                        onClick={toggleCounterStatus}
                        disabled={!counter}
                        variant={counter?.is_open ? "destructive" : "default"}
                        size="sm"
                      >
                        {counter?.is_open ? 'Tutup Loket' : 'Buka Loket'}
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Right: Daftar Antrian */}
            <div className="col-span-12 lg:col-span-7 space-y-4">
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-base flex items-center justify-between">
                    <span>Daftar Antrian Menunggu</span>
                    <Badge variant="outline" className="text-xs">
                      {waitingQueues.length} antrian
                    </Badge>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-2 max-h-[280px] overflow-y-auto">
                  {waitingQueues.length > 0 ? (
                    waitingQueues.slice(0, 10).map((q, i) => (
                      <div key={q.id} className="flex items-center justify-between p-3 bg-slate-50 rounded-md border border-slate-100 hover:bg-blue-50 hover:border-blue-200 transition-colors">
                        <div className="flex items-center gap-3">
                          <span className="font-mono text-xs font-semibold text-slate-400 w-6">{i + 1}</span>
                          <span className="text-xl font-bold text-blue-700">{q.number}</span>
                        </div>
                        <Badge variant="outline" className="text-xs text-slate-500 border-slate-300">
                          Menunggu
                        </Badge>
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-8 text-slate-400">
                      <Clock className="w-10 h-10 mx-auto mb-2 opacity-50" />
                      <p className="text-sm">Tidak ada antrian</p>
                    </div>
                  )}
                </CardContent>
              </Card>

              <Button
                onClick={handleCallNext}
                disabled={waitingQueues.length === 0 || calling || !counter?.is_open}
                className="w-full h-12 bg-blue-600 hover:bg-blue-700 text-base font-semibold shadow-lg"
              >
                <Phone className="w-5 h-5 mr-2" />
                {calling ? "Memanggil..." : "Panggil Antrian Berikutnya"}
              </Button>
            </div>
          </div>

          {/* Statistics Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card>
              <CardContent className="p-4 flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-500">Total Hari Ini</p>
                  <div className="text-3xl font-bold text-slate-800 mt-1">{todayTotal}</div>
                </div>
                <div className="h-12 w-12 bg-slate-100 rounded-full flex items-center justify-center text-slate-600">
                  <Users className="w-6 h-6" />
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4 flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-500">Selesai</p>
                  <div className="text-3xl font-bold text-green-600 mt-1">{todayDone}</div>
                </div>
                <div className="h-12 w-12 bg-green-100 rounded-full flex items-center justify-center text-green-600">
                  <CheckCircle className="w-6 h-6" />
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4 flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-500">Menunggu</p>
                  <div className="text-3xl font-bold text-amber-600 mt-1">{todayWaiting}</div>
                </div>
                <div className="h-12 w-12 bg-amber-100 rounded-full flex items-center justify-center text-amber-600">
                  <Clock className="w-6 h-6" />
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4 flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-500">Dilewati</p>
                  <div className="text-3xl font-bold text-red-600 mt-1">{todaySkipped}</div>
                </div>
                <div className="h-12 w-12 bg-red-100 rounded-full flex items-center justify-center text-red-600">
                  <SkipForward className="w-6 h-6" />
                </div>
              </CardContent>
            </Card>
          </div>
        </>
      )}
    </div>
  );
}
