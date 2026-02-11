import { useState, useEffect } from "react";
import api from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { Phone, Users, CheckCircle, Clock, Building2, Loader, AlertCircle, RefreshCw } from "lucide-react";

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
  queue_number: string;
  status: string;
  service_id: string;
  counter_id?: string;
  created_at: string;
}

export default function AdminLoketPanggilan() {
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
    } catch (err: any) {
      setError(err.response?.data?.message || "Gagal memuat data");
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

  const callNext = async () => {
    if (!counter || waitingQueues.length === 0) return;

    try {
      setCalling(true);
      const nextQueue = waitingQueues[0];
      await api.post(`/queues/${nextQueue.id}/call`, { counter_id: counter.id });
      await fetchData();
    } catch (err: any) {
      alert(err.response?.data?.message || "Gagal memanggil antrian");
      console.error("Error calling queue:", err);
    } finally {
      setCalling(false);
    }
  };

  const toggleCounterStatus = async () => {
    if (!counter) return;

    try {
      setCalling(true);
      const newStatus = !counter.is_open;
      await api.put(`/counters/${counter.id}`, { is_open: newStatus });
      await fetchData();
    } catch (err: any) {
      alert(err.response?.data?.message || "Gagal update status loket");
      console.error("Error updating counter:", err);
    } finally {
      setCalling(false);
    }
  };

  return (
    <div>
      {error && (
        <div className="flex items-center gap-2 p-4 bg-red-50 border-2 border-red-300 rounded-lg text-red-700 font-medium m-6">
          <AlertCircle className="h-5 w-5" />
          <span>{error}</span>
          <button onClick={fetchData} className="ml-auto underline font-semibold">Coba Lagi</button>
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center py-12">
          <Loader className="h-6 w-6 animate-spin text-blue-600" />
          <span className="ml-2 text-blue-700 font-semibold">Memuat data...</span>
        </div>
      ) : (
        <div className="min-h-screen bg-white p-6">
          {/* Header */}
          <h1 className="text-2xl font-bold text-blue-900 mb-6">Loket Panggilan Antrian</h1>

          {/* 4 Kolom Ruang */}
          <div className="grid grid-cols-4 gap-4 mb-6">
            {counters.map((counter) => (
              <div
                key={counter.id}
                onClick={() => setSelectedCounter(counter.id)}
                className={cn(
                  "cursor-pointer p-5 rounded-lg border-2 transition-all",
                  selectedCounter === counter.id
                    ? "border-blue-500 bg-blue-50 shadow-md"
                    : "border-blue-300 bg-white hover:shadow-md"
                )}
              >
                <p className="font-bold text-sm text-blue-900 mb-2">{counter.name}</p>
                <p className="text-xs text-blue-600 mb-3">
                  {services.find((s) => s.id === counter.service_id)?.name || "-"}
                </p>
                <div>
                  <Badge className={`${counter.is_open ? "bg-blue-600 hover:bg-blue-600" : "bg-gray-500 hover:bg-gray-500"} text-white text-xs px-2 py-1`}>
                    {counter.is_open ? "Buka" : "Tutup"}
                  </Badge>
                </div>
              </div>
            ))}
          </div>

          {/* Main Content - 2 Kolom */}
          <div className="grid grid-cols-2 gap-6 mb-6">
            {/* Kiri: Panggilan Saat Ini */}
            <div className="border-2 border-blue-300 rounded-lg p-6 bg-white">
              <div className="flex items-center gap-2 mb-4">
                <Phone className="w-5 h-5 text-blue-600" />
                <h2 className="font-bold text-sm text-blue-900">Panggilan Saat Ini</h2>
              </div>
              {currentCalled ? (
                <div className="text-center py-12">
                  <p className="text-blue-400 text-xs font-bold mb-4 tracking-widest">NOMOR ANTRIAN</p>
                  <p className="text-9xl font-bold text-blue-600 mb-4">{currentCalled.queue_number}</p>
                  <p className="text-sm text-blue-600">{counter?.name} — {serviceName}</p>
                </div>
              ) : (
                <div className="text-center py-12">
                  <p className="text-blue-400 text-sm">Menunggu Antrian...</p>
                </div>
              )}
            </div>

            {/* Kanan: Status Loket & Daftar Antrian */}
            <div className="flex flex-col gap-4">
              {/* Status Loket */}
              <div className="border-2 border-blue-300 rounded-lg p-6 bg-white">
                <h3 className="font-bold text-sm text-blue-900 mb-4">Status Loket</h3>
                <div className="flex items-center justify-between bg-blue-50 p-3 rounded-lg mb-4">
                  <span className="text-sm font-semibold text-blue-900">{counter?.name || "Pilih loket"}</span>
                  <Badge className={`${counter?.is_open ? "bg-blue-600 hover:bg-blue-600" : "bg-gray-500 hover:bg-gray-500"} text-white text-xs px-2 py-1`}>
                    {counter?.is_open ? "Buka" : "Tutup"}
                  </Badge>
                </div>
                <Button
                  className="w-full bg-red-500 hover:bg-red-600 text-white font-bold py-3 rounded-lg text-sm"
                  onClick={toggleCounterStatus}
                  disabled={calling || !counter}
                >
                  {counter?.is_open ? "Tutup Loket" : "Buka Loket"}
                </Button>
              </div>

              {/* Daftar Antrian */}
              <div className="border-2 border-blue-300 rounded-lg p-6 bg-white flex-1 flex flex-col">
                <h3 className="font-bold text-sm text-blue-900 mb-4">Daftar Antrian Menunggu</h3>
                <ul className="flex-1 space-y-2 mb-4 min-h-24">
                  {waitingQueues.length > 0 ? (
                    waitingQueues.slice(0, 5).map((q) => (
                      <li key={q.id} className="flex items-center justify-between text-sm bg-blue-50 p-3 rounded-lg">
                        <span className="font-bold text-blue-700">{q.queue_number}</span>
                        <span className="text-blue-600 text-xs">Menunggu</span>
                      </li>
                    ))
                  ) : (
                    <li className="text-center text-blue-400 text-xs py-4">Tidak ada antrian</li>
                  )}
                </ul>
                <Button
                  className="w-full bg-blue-700 hover:bg-blue-800 text-white font-bold py-3 rounded-lg text-sm"
                  disabled={waitingQueues.length === 0 || calling || !counter?.is_open}
                  onClick={callNext}
                >
                  {calling ? "Memanggil..." : "Panggil Antrian Selanjutnya"}
                </Button>
              </div>
            </div>
          </div>

          {/* 4 Kolom Statistics */}
          <div className="grid grid-cols-4 gap-4">
            <div className="border-2 border-blue-300 rounded-lg p-6 bg-white text-center">
              <Users className="w-8 h-8 text-blue-600 mx-auto mb-3" />
              <p className="text-3xl font-bold text-blue-700">{todayTotal}</p>
              <p className="text-xs text-blue-600 font-semibold mt-2">Total Pasien</p>
            </div>
            <div className="border-2 border-green-300 rounded-lg p-6 bg-white text-center">
              <CheckCircle className="w-8 h-8 text-green-600 mx-auto mb-3" />
              <p className="text-3xl font-bold text-green-700">{todayDone}</p>
              <p className="text-xs text-green-600 font-semibold mt-2">Selesai</p>
            </div>
            <div className="border-2 border-amber-300 rounded-lg p-6 bg-white text-center">
              <Clock className="w-8 h-8 text-amber-600 mx-auto mb-3" />
              <p className="text-3xl font-bold text-amber-700">{todayWaiting}</p>
              <p className="text-xs text-amber-600 font-semibold mt-2">Menunggu</p>
            </div>
            <div className="border-2 border-red-300 rounded-lg p-6 bg-white text-center">
              <Phone className="w-8 h-8 text-red-600 mx-auto mb-3" />
              <p className="text-3xl font-bold text-red-700">{queues.filter((q) => q.status === "skipped").length}</p>
              <p className="text-xs text-red-600 font-semibold mt-2">Dilewati</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
