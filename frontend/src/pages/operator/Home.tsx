import React, { useState, useMemo, useEffect } from 'react';
import { useQueue } from '@/contexts/QueueContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  Users,
  CheckCircle,
  Clock,
  Phone,
  Power,
  Volume2,
  SkipForward,
  RotateCcw,
  LogOut,
  Monitor
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { speak, formatQueueNumberForSpeech } from '@/lib/utils';

const OperatorHome: React.FC = () => {
  const { user, logout } = useAuth();
  const { queues, counters, services, callNext, skipQueue, updateCounter } = useQueue(); // Assuming updateCounter exists or similar

  // Local state for the operator's session
  const [selectedCounterId, setSelectedCounterId] = useState<string | null>(null);
  const [isCounterOnline, setIsCounterOnline] = useState(false);

  // Derived state
  const selectedCounter = useMemo(() =>
    counters.find(c => c.id === selectedCounterId),
    [counters, selectedCounterId]
  );

  // Sync local online state with selected counter
  useEffect(() => {
    if (selectedCounter) {
      setIsCounterOnline(selectedCounter.isOpen);
    }
  }, [selectedCounter]);

  const activeQueue = useMemo(() =>
    queues.find(q => q.counterId === selectedCounterId && q.status === 'called'),
    [queues, selectedCounterId]
  );

  const waitingList = useMemo(() => {
    if (!selectedCounter) return [];
    return queues
      .filter(q => q.serviceId === selectedCounter.serviceId && q.status === 'waiting')
      .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
  }, [queues, selectedCounter]);

  const stats = useMemo(() => {
    const relevantQueues = queues.filter(q =>
      selectedCounter ? q.serviceId === selectedCounter.serviceId : true
    );

    return {
      total: relevantQueues.length,
      completed: relevantQueues.filter(q => q.status === 'completed').length,
      waiting: relevantQueues.filter(q => q.status === 'waiting').length,
      skipped: relevantQueues.filter(q => q.status === 'skipped').length,
    };
  }, [queues, selectedCounter]);

  // Handler
  const handleCallNext = async () => {
    if (selectedCounterId) {
      const result = await callNext(selectedCounterId);
      if (result) {
        const spokenNumber = formatQueueNumberForSpeech(result.number);
        const counterName = selectedCounter?.name || "Loket";
        const spokenCounter = counterName.toLowerCase().startsWith('ruang') || counterName.toLowerCase().startsWith('poli')
          ? counterName
          : `Loket ${counterName}`;

        speak(`Nomor antrian, ${spokenNumber}, silakan ke ${spokenCounter}`);
      }
    }
  };

  const handleRecall = () => {
    console.log("Recall current number");
    if (activeQueue) {
      const spokenNumber = formatQueueNumberForSpeech(activeQueue.number);
      const counterName = selectedCounter?.name || "Loket";
      const spokenCounter = counterName.toLowerCase().startsWith('ruang') || counterName.toLowerCase().startsWith('poli')
        ? counterName
        : `Loket ${counterName}`;

      speak(`Panggilan ulang, Nomor antrian, ${spokenNumber}, silakan ke ${spokenCounter}`);
    }
  };

  const handleSkip = () => {
    if (activeQueue) {
      skipQueue(activeQueue.id);
    }
  };

  const toggleCounterStatus = async () => {
    if (!selectedCounterId) return;

    // Optimistic update
    const newState = !isCounterOnline;
    setIsCounterOnline(newState);

    try {
      await updateCounter(selectedCounterId, { isOpen: newState });
    } catch (e) {
      // Revert on failure
      setIsCounterOnline(!newState);
      console.error("Failed to update counter status", e);
    }
  };

  return (
    <div className="flex flex-col h-full bg-slate-50/50 p-6 gap-6">

      {/* 4 Room Cards at Top */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {counters.slice(0, 4).map((counter, index) => {
          const isActive = selectedCounterId === counter.id;
          const queueCount = queues.filter(q => q.serviceId === counter.serviceId && q.status === 'waiting').length;

          return (
            <Card
              key={counter.id}
              onClick={() => setSelectedCounterId(counter.id)}
              className={`cursor-pointer transition-all border-2 hover:shadow-md ${isActive
                ? 'border-blue-600 bg-blue-50/50 ring-2 ring-blue-600/20'
                : 'border-slate-200 hover:border-blue-300'
                }`}
            >
              <CardContent className="p-4">
                <div className="flex justify-between items-start mb-3">
                  <h4 className="font-bold text-base text-slate-800">
                    {counter.name.toLowerCase().startsWith('ruang') || counter.name.toLowerCase().startsWith('loket') || counter.name.toLowerCase().startsWith('poli')
                      ? counter.name
                      : `Ruang ${index + 1}`}
                  </h4>
                  <Badge variant={isActive ? "default" : "secondary"} className="text-xs">
                    {isActive ? "Aktif" : "Idle"}
                  </Badge>
                </div>
                <p className="text-xs text-slate-500 mb-2">
                  {services.find(s => s.id === counter.serviceId)?.name || 'Umum'}
                </p>
                <div className="flex items-center gap-1 text-xs text-slate-400">
                  <Users className="w-3 h-3" />
                  <span>{queueCount} menunggu</span>
                </div>
              </CardContent>
            </Card>
          );
        })}

        {counters.length < 4 && Array.from({ length: 4 - counters.length }).map((_, i) => (
          <Card key={`empty-${i}`} className="border-2 border-dashed border-slate-200 bg-slate-50/30">
            <CardContent className="p-4 flex items-center justify-center h-full">
              <p className="text-xs text-slate-400">Ruang {counters.length + i + 1}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-12 gap-6 flex-1">

        {/* Left Column: Call Panel */}
        <div className="col-span-12 lg:col-span-7 flex flex-col gap-6">

          {/* Active Call Card */}
          <Card className="flex flex-col justify-center items-center py-12 bg-white border-2 border-slate-200 shadow-md min-h-[280px]">
            <div className="flex items-center gap-2 text-slate-500 mb-4 uppercase tracking-wider text-xs font-semibold">
              <Phone className="w-4 h-4" />
              Panggilan Saat Ini
            </div>

            {selectedCounterId ? (
              activeQueue ? (
                <>
                  <div className="text-8xl font-black tracking-tighter mb-3 tabular-nums text-blue-600">
                    {activeQueue.number}
                  </div>
                  <div className="flex flex-col items-center gap-1 text-slate-600">
                    <span className="text-lg font-semibold">
                      {((n) => n.toLowerCase().match(/^(ruang|loket|poli)/) ? n : `Ruang ${n}`)(counters.find(c => c.id === selectedCounterId)?.name || selectedCounterId || "")}
                    </span>
                    <span className="text-sm text-slate-400">
                      {services.find(s => s.id === activeQueue.serviceId)?.name || 'Layanan Umum'}
                    </span>
                  </div>
                </>
              ) : (
                <div className="text-center opacity-60">
                  <div className="text-6xl font-bold mb-3 text-slate-300">---</div>
                  <p className="text-lg text-slate-500">Belum ada panggilan</p>
                  <p className="text-xs text-slate-400 mt-1">Silakan panggil antrian berikutnya</p>
                </div>
              )
            ) : (
              <div className="text-center opacity-60">
                <Monitor className="w-16 h-16 mb-3 mx-auto text-slate-300" />
                <p className="text-xl font-semibold text-slate-500">Pilih Ruang</p>
                <p className="text-xs text-slate-400 mt-1">Pilih ruang di atas untuk memulai</p>
              </div>
            )}
          </Card>

          {/* Status Loket */}
          <Card className="border-l-4 border-l-blue-600">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className={`w-3 h-3 rounded-full ${isCounterOnline ? 'bg-green-500 animate-pulse' : 'bg-slate-300'}`} />
                  <div>
                    <p className="font-semibold text-slate-800">Status Loket</p>
                    <p className="text-xs text-slate-500">
                      {selectedCounter ? selectedCounter.name : 'Belum dipilih'}
                    </p>
                  </div>
                </div>
                <Button
                  onClick={toggleCounterStatus}
                  disabled={!selectedCounterId}
                  variant={isCounterOnline ? "destructive" : "default"}
                  size="sm"
                  className="gap-2"
                >
                  <Power className="w-4 h-4" />
                  {isCounterOnline ? 'Tutup Loket' : 'Buka Loket'}
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Recall & Skip Buttons */}
          <div className="grid grid-cols-2 gap-3">
            <Button
              variant="outline"
              className="h-11 border-slate-300 text-slate-700 hover:bg-slate-50 hover:text-blue-600 hover:border-blue-400"
              onClick={handleRecall}
              disabled={!activeQueue}
            >
              <RotateCcw className="mr-2 w-4 h-4" /> Recall
            </Button>
            <Button
              variant="outline"
              className="h-11 border-slate-300 text-slate-700 hover:bg-red-50 hover:text-red-600 hover:border-red-400"
              onClick={handleSkip}
              disabled={!activeQueue}
            >
              <SkipForward className="mr-2 w-4 h-4" /> Skip
            </Button>
          </div>

        </div>

        {/* Right Column: Waiting List & Controls */}
        <div className="col-span-12 lg:col-span-5 space-y-4">

          {/* Status Loket Header */}
          <Card className="bg-slate-50 border-slate-200">
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-2">
                <h3 className="font-bold text-sm text-slate-700">Status Loket</h3>
                <Badge variant={isCounterOnline ? "default" : "secondary"} className="text-xs">
                  {isCounterOnline ? "Online" : "Break"}
                </Badge>
              </div>
              <p className="text-xs text-slate-500">
                {selectedCounter
                  ? `${selectedCounter.name} - ${services.find(s => s.id === selectedCounter.serviceId)?.name || 'Umum'}`
                  : 'Pilih loket untuk memulai'}
              </p>
            </CardContent>
          </Card>

          {/* Waiting List */}
          <Card className="flex-1">
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center justify-between">
                <span>Daftar Antrian Menunggu</span>
                <Badge variant="outline" className="text-xs">
                  {waitingList.length} antrian
                </Badge>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 max-h-[300px] overflow-y-auto">
              {waitingList.length > 0 ? (
                waitingList.slice(0, 10).map((q, i) => (
                  <div key={q.id} className="flex justify-between items-center p-2.5 bg-slate-50 rounded-md border border-slate-100 hover:bg-blue-50 hover:border-blue-200 transition-colors">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-semibold text-slate-400 w-5">{i + 1}</span>
                      <span className="text-lg font-bold text-blue-700">{q.number}</span>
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

          {/* Call Next Button */}
          <Button
            onClick={handleCallNext}
            disabled={!selectedCounterId || !isCounterOnline || waitingList.length === 0}
            className="w-full h-12 bg-blue-600 hover:bg-blue-700 text-base font-semibold shadow-lg"
          >
            <Phone className="w-5 h-5 mr-2" />
            Panggil Antrian Berikutnya
          </Button>

        </div>

      </div>

      {/* Stats Cards Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Total Hari Ini</p>
              <div className="text-2xl font-bold text-slate-800">{stats.total}</div>
            </div>
            <div className="h-10 w-10 bg-slate-100 rounded-full flex items-center justify-center text-slate-600">
              <Users className="w-5 h-5" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Selesai</p>
              <div className="text-2xl font-bold text-green-600">{stats.completed}</div>
            </div>
            <div className="h-10 w-10 bg-green-100 rounded-full flex items-center justify-center text-green-600">
              <CheckCircle className="w-5 h-5" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Menunggu</p>
              <div className="text-2xl font-bold text-amber-600">{stats.waiting}</div>
            </div>
            <div className="h-10 w-10 bg-amber-100 rounded-full flex items-center justify-center text-amber-600">
              <Clock className="w-5 h-5" />
            </div>
          </CardContent>
        </Card>
      </div>

    </div>
  );
};

export default OperatorHome;
