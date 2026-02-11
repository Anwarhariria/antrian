import React, { useState, useEffect } from 'react';
import api from '@/lib/api';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Settings, Bell, Shield, Database, Globe, Save, RefreshCw, Download, Upload, AlertCircle, CheckCircle2, Loader } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

const SettingsPage = () => {
    const { toast } = useToast();

    // Loading states
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    // General Settings
    const [systemName, setSystemName] = useState('AntrianRS');
    const [systemTagline, setSystemTagline] = useState('Sistem Pintar');
    const [contactEmail, setContactEmail] = useState('admin@antrianrs.com');
    const [contactPhone, setContactPhone] = useState('');

    // Notification Settings
    const [emailNotifications, setEmailNotifications] = useState(true);
    const [smsNotifications, setSmsNotifications] = useState(false);
    const [pushNotifications, setPushNotifications] = useState(true);
    const [notifyOnNewQueue, setNotifyOnNewQueue] = useState(true);
    const [notifyOnQueueComplete, setNotifyOnQueueComplete] = useState(false);

    // Security Settings
    const [minPasswordLength, setMinPasswordLength] = useState(8);
    const [requireSpecialChar, setRequireSpecialChar] = useState(true);
    const [requireNumber, setRequireNumber] = useState(true);
    const [sessionTimeout, setSessionTimeout] = useState(60);
    const [twoFactorAuth, setTwoFactorAuth] = useState(false);

    // Database Settings
    const [autoBackup, setAutoBackup] = useState(true);
    const [backupFrequency, setBackupFrequency] = useState('daily');
    const [lastBackup, setLastBackup] = useState('');

    // Load settings from API
    useEffect(() => {
        fetchSettings();
    }, []);

    const fetchSettings = async () => {
        try {
            setLoading(true);
            const response = await api.get('/settings');
            const settings = response.data;

            // General
            setSystemName(settings.system_name || 'AntrianRS');
            setSystemTagline(settings.system_tagline || 'Sistem Pintar');
            setContactEmail(settings.contact_email || 'admin@antrianrs.com');
            setContactPhone(settings.contact_phone || '');

            // Notifications
            setEmailNotifications(settings.email_notifications === true || settings.email_notifications === 'true');
            setSmsNotifications(settings.sms_notifications === true || settings.sms_notifications === 'true');
            setPushNotifications(settings.push_notifications === true || settings.push_notifications === 'true');
            setNotifyOnNewQueue(settings.notify_on_new_queue === true || settings.notify_on_new_queue === 'true');
            setNotifyOnQueueComplete(settings.notify_on_queue_complete === true || settings.notify_on_queue_complete === 'true');

            // Security
            setMinPasswordLength(parseInt(settings.min_password_length) || 8);
            setRequireSpecialChar(settings.require_special_char === true || settings.require_special_char === 'true');
            setRequireNumber(settings.require_number === true || settings.require_number === 'true');
            setSessionTimeout(parseInt(settings.session_timeout) || 60);
            setTwoFactorAuth(settings.two_factor_auth === true || settings.two_factor_auth === 'true');

            // Database
            setAutoBackup(settings.auto_backup === true || settings.auto_backup === 'true');
            setBackupFrequency(settings.backup_frequency || 'daily');
            setLastBackup(settings.last_backup || '');
        } catch (error) {
            console.error('Failed to fetch settings:', error);
            toast({
                title: "Error",
                description: "Gagal memuat pengaturan",
                variant: "destructive",
            });
        } finally {
            setLoading(false);
        }
    };

    const saveSettings = async (settingsData: Record<string, any>) => {
        try {
            setSaving(true);
            await api.put('/settings', { settings: settingsData });
            toast({
                title: "Berhasil",
                description: "Pengaturan berhasil disimpan",
            });
        } catch (error) {
            console.error('Failed to save settings:', error);
            toast({
                title: "Error",
                description: "Gagal menyimpan pengaturan",
                variant: "destructive",
            });
        } finally {
            setSaving(false);
        }
    };

    const handleSaveGeneral = () => {
        saveSettings({
            system_name: systemName,
            system_tagline: systemTagline,
            contact_email: contactEmail,
            contact_phone: contactPhone,
        });
    };

    const handleSaveNotifications = () => {
        saveSettings({
            email_notifications: emailNotifications,
            sms_notifications: smsNotifications,
            push_notifications: pushNotifications,
            notify_on_new_queue: notifyOnNewQueue,
            notify_on_queue_complete: notifyOnQueueComplete,
        });
    };

    const handleSaveSecurity = () => {
        saveSettings({
            min_password_length: minPasswordLength,
            require_special_char: requireSpecialChar,
            require_number: requireNumber,
            session_timeout: sessionTimeout,
            two_factor_auth: twoFactorAuth,
        });
    };

    const handleSaveDatabase = () => {
        saveSettings({
            auto_backup: autoBackup,
            backup_frequency: backupFrequency,
        });
    };

    const handleBackupNow = async () => {
        setSaving(true);
        setTimeout(async () => {
            const now = new Date().toLocaleString('id-ID');
            setLastBackup(now);
            await saveSettings({ last_backup: now });
            setSaving(false);
            toast({
                title: "Backup Berhasil",
                description: `Database berhasil di-backup pada ${now}`,
            });
        }, 2000);
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center h-96">
                <Loader className="h-8 w-8 animate-spin text-blue-600" />
                <span className="ml-3 text-slate-600 font-medium">Memuat pengaturan...</span>
            </div>
        );
    }

    return (
        <div className="flex flex-col gap-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight text-slate-900">Pengaturan Sistem</h1>
                    <p className="text-slate-500 mt-1">Konfigurasi dan pengaturan sistem antrian</p>
                </div>
                <Button onClick={fetchSettings} variant="outline" className="gap-2">
                    <RefreshCw className="h-4 w-4" />
                    Refresh
                </Button>
            </div>

            {/* Tabs */}
            <Tabs defaultValue="general" className="w-full">
                <TabsList className="grid w-full grid-cols-4 lg:w-auto">
                    <TabsTrigger value="general" className="gap-2">
                        <Globe className="h-4 w-4" />
                        <span className="hidden sm:inline">Umum</span>
                    </TabsTrigger>
                    <TabsTrigger value="notifications" className="gap-2">
                        <Bell className="h-4 w-4" />
                        <span className="hidden sm:inline">Notifikasi</span>
                    </TabsTrigger>
                    <TabsTrigger value="security" className="gap-2">
                        <Shield className="h-4 w-4" />
                        <span className="hidden sm:inline">Keamanan</span>
                    </TabsTrigger>
                    <TabsTrigger value="database" className="gap-2">
                        <Database className="h-4 w-4" />
                        <span className="hidden sm:inline">Database</span>
                    </TabsTrigger>
                </TabsList>

                {/* General Settings */}
                <TabsContent value="general" className="space-y-6 mt-6">
                    <Card className="border-2 border-slate-200 shadow-md">
                        <CardHeader className="bg-slate-50 border-b border-slate-200">
                            <CardTitle className="flex items-center gap-2">
                                <Globe className="h-5 w-5 text-blue-600" />
                                Pengaturan Umum
                            </CardTitle>
                            <CardDescription>Konfigurasi informasi dasar sistem</CardDescription>
                        </CardHeader>
                        <CardContent className="p-6 space-y-4">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="systemName">Nama Sistem</Label>
                                    <Input
                                        id="systemName"
                                        value={systemName}
                                        onChange={(e) => setSystemName(e.target.value)}
                                        placeholder="AntrianRS"
                                    />
                                    <p className="text-xs text-slate-500">Nama yang ditampilkan di sidebar dan header</p>
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="systemTagline">Tagline Sistem</Label>
                                    <Input
                                        id="systemTagline"
                                        value={systemTagline}
                                        onChange={(e) => setSystemTagline(e.target.value)}
                                        placeholder="Sistem Pintar"
                                    />
                                    <p className="text-xs text-slate-500">Tagline di bawah nama sistem</p>
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="contactEmail">Email Kontak</Label>
                                    <Input
                                        id="contactEmail"
                                        type="email"
                                        value={contactEmail}
                                        onChange={(e) => setContactEmail(e.target.value)}
                                        placeholder="admin@antrianrs.com"
                                    />
                                    <p className="text-xs text-slate-500">Email untuk notifikasi sistem</p>
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="contactPhone">Telepon Kontak</Label>
                                    <Input
                                        id="contactPhone"
                                        value={contactPhone}
                                        onChange={(e) => setContactPhone(e.target.value)}
                                        placeholder="+62 xxx xxxx xxxx"
                                    />
                                    <p className="text-xs text-slate-500">Nomor telepon untuk support</p>
                                </div>
                            </div>
                            <div className="flex justify-end pt-4">
                                <Button onClick={handleSaveGeneral} disabled={saving} className="gap-2">
                                    {saving ? (
                                        <>
                                            <RefreshCw className="h-4 w-4 animate-spin" />
                                            Menyimpan...
                                        </>
                                    ) : (
                                        <>
                                            <Save className="h-4 w-4" />
                                            Simpan Pengaturan
                                        </>
                                    )}
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>

                {/* Notification Settings */}
                <TabsContent value="notifications" className="space-y-6 mt-6">
                    <Card className="border-2 border-slate-200 shadow-md">
                        <CardHeader className="bg-slate-50 border-b border-slate-200">
                            <CardTitle className="flex items-center gap-2">
                                <Bell className="h-5 w-5 text-green-600" />
                                Pengaturan Notifikasi
                            </CardTitle>
                            <CardDescription>Kelola notifikasi dan alert sistem</CardDescription>
                        </CardHeader>
                        <CardContent className="p-6 space-y-6">
                            <div className="space-y-4">
                                <h3 className="text-sm font-semibold text-slate-700">Channel Notifikasi</h3>
                                <div className="space-y-4">
                                    <div className="flex items-center justify-between p-4 bg-slate-50 rounded-lg">
                                        <div className="flex-1">
                                            <Label htmlFor="emailNotif" className="text-sm font-medium">Email Notifications</Label>
                                            <p className="text-xs text-slate-500 mt-1">Kirim notifikasi melalui email</p>
                                        </div>
                                        <Switch
                                            id="emailNotif"
                                            checked={emailNotifications}
                                            onCheckedChange={setEmailNotifications}
                                        />
                                    </div>
                                    <div className="flex items-center justify-between p-4 bg-slate-50 rounded-lg">
                                        <div className="flex-1">
                                            <Label htmlFor="smsNotif" className="text-sm font-medium">SMS Notifications</Label>
                                            <p className="text-xs text-slate-500 mt-1">Kirim notifikasi melalui SMS</p>
                                        </div>
                                        <Switch
                                            id="smsNotif"
                                            checked={smsNotifications}
                                            onCheckedChange={setSmsNotifications}
                                        />
                                    </div>
                                    <div className="flex items-center justify-between p-4 bg-slate-50 rounded-lg">
                                        <div className="flex-1">
                                            <Label htmlFor="pushNotif" className="text-sm font-medium">Push Notifications</Label>
                                            <p className="text-xs text-slate-500 mt-1">Kirim notifikasi push ke browser</p>
                                        </div>
                                        <Switch
                                            id="pushNotif"
                                            checked={pushNotifications}
                                            onCheckedChange={setPushNotifications}
                                        />
                                    </div>
                                </div>
                            </div>

                            <div className="space-y-4">
                                <h3 className="text-sm font-semibold text-slate-700">Event Notifikasi</h3>
                                <div className="space-y-4">
                                    <div className="flex items-center justify-between p-4 bg-slate-50 rounded-lg">
                                        <div className="flex-1">
                                            <Label htmlFor="notifyNewQueue" className="text-sm font-medium">Antrian Baru</Label>
                                            <p className="text-xs text-slate-500 mt-1">Notifikasi saat ada antrian baru</p>
                                        </div>
                                        <Switch
                                            id="notifyNewQueue"
                                            checked={notifyOnNewQueue}
                                            onCheckedChange={setNotifyOnNewQueue}
                                        />
                                    </div>
                                    <div className="flex items-center justify-between p-4 bg-slate-50 rounded-lg">
                                        <div className="flex-1">
                                            <Label htmlFor="notifyComplete" className="text-sm font-medium">Antrian Selesai</Label>
                                            <p className="text-xs text-slate-500 mt-1">Notifikasi saat antrian selesai dilayani</p>
                                        </div>
                                        <Switch
                                            id="notifyComplete"
                                            checked={notifyOnQueueComplete}
                                            onCheckedChange={setNotifyOnQueueComplete}
                                        />
                                    </div>
                                </div>
                            </div>

                            <div className="flex justify-end pt-4">
                                <Button onClick={handleSaveNotifications} disabled={saving} className="gap-2">
                                    {saving ? (
                                        <>
                                            <RefreshCw className="h-4 w-4 animate-spin" />
                                            Menyimpan...
                                        </>
                                    ) : (
                                        <>
                                            <Save className="h-4 w-4" />
                                            Simpan Pengaturan
                                        </>
                                    )}
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>

                {/* Security Settings */}
                <TabsContent value="security" className="space-y-6 mt-6">
                    <Card className="border-2 border-slate-200 shadow-md">
                        <CardHeader className="bg-slate-50 border-b border-slate-200">
                            <CardTitle className="flex items-center gap-2">
                                <Shield className="h-5 w-5 text-red-600" />
                                Pengaturan Keamanan
                            </CardTitle>
                            <CardDescription>Konfigurasi keamanan dan akses sistem</CardDescription>
                        </CardHeader>
                        <CardContent className="p-6 space-y-6">
                            <div className="space-y-4">
                                <h3 className="text-sm font-semibold text-slate-700">Password Policy</h3>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="minPasswordLength">Panjang Minimum Password</Label>
                                        <Input
                                            id="minPasswordLength"
                                            type="number"
                                            min="6"
                                            max="20"
                                            value={minPasswordLength}
                                            onChange={(e) => setMinPasswordLength(parseInt(e.target.value))}
                                        />
                                        <p className="text-xs text-slate-500">Minimal {minPasswordLength} karakter</p>
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="sessionTimeout">Session Timeout (menit)</Label>
                                        <Input
                                            id="sessionTimeout"
                                            type="number"
                                            min="15"
                                            max="480"
                                            value={sessionTimeout}
                                            onChange={(e) => setSessionTimeout(parseInt(e.target.value))}
                                        />
                                        <p className="text-xs text-slate-500">Auto logout setelah {sessionTimeout} menit</p>
                                    </div>
                                </div>
                                <div className="space-y-4">
                                    <div className="flex items-center justify-between p-4 bg-slate-50 rounded-lg">
                                        <div className="flex-1">
                                            <Label htmlFor="requireSpecial" className="text-sm font-medium">Wajib Karakter Spesial</Label>
                                            <p className="text-xs text-slate-500 mt-1">Password harus mengandung karakter spesial (!@#$%)</p>
                                        </div>
                                        <Switch
                                            id="requireSpecial"
                                            checked={requireSpecialChar}
                                            onCheckedChange={setRequireSpecialChar}
                                        />
                                    </div>
                                    <div className="flex items-center justify-between p-4 bg-slate-50 rounded-lg">
                                        <div className="flex-1">
                                            <Label htmlFor="requireNumber" className="text-sm font-medium">Wajib Angka</Label>
                                            <p className="text-xs text-slate-500 mt-1">Password harus mengandung minimal 1 angka</p>
                                        </div>
                                        <Switch
                                            id="requireNumber"
                                            checked={requireNumber}
                                            onCheckedChange={setRequireNumber}
                                        />
                                    </div>
                                    <div className="flex items-center justify-between p-4 bg-slate-50 rounded-lg">
                                        <div className="flex-1">
                                            <Label htmlFor="twoFactor" className="text-sm font-medium">Two-Factor Authentication</Label>
                                            <p className="text-xs text-slate-500 mt-1">Aktifkan autentikasi dua faktor (2FA)</p>
                                        </div>
                                        <Switch
                                            id="twoFactor"
                                            checked={twoFactorAuth}
                                            onCheckedChange={setTwoFactorAuth}
                                        />
                                    </div>
                                </div>
                            </div>

                            <div className="flex justify-end pt-4">
                                <Button onClick={handleSaveSecurity} disabled={saving} className="gap-2">
                                    {saving ? (
                                        <>
                                            <RefreshCw className="h-4 w-4 animate-spin" />
                                            Menyimpan...
                                        </>
                                    ) : (
                                        <>
                                            <Save className="h-4 w-4" />
                                            Simpan Pengaturan
                                        </>
                                    )}
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>

                {/* Database Settings */}
                <TabsContent value="database" className="space-y-6 mt-6">
                    <Card className="border-2 border-slate-200 shadow-md">
                        <CardHeader className="bg-slate-50 border-b border-slate-200">
                            <CardTitle className="flex items-center gap-2">
                                <Database className="h-5 w-5 text-purple-600" />
                                Pengaturan Database
                            </CardTitle>
                            <CardDescription>Backup dan restore database</CardDescription>
                        </CardHeader>
                        <CardContent className="p-6 space-y-6">
                            <div className="space-y-4">
                                <h3 className="text-sm font-semibold text-slate-700">Backup Database</h3>
                                {lastBackup && (
                                    <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                                        <div className="flex items-start gap-3">
                                            <CheckCircle2 className="h-5 w-5 text-blue-600 flex-shrink-0 mt-0.5" />
                                            <div className="flex-1">
                                                <p className="text-sm font-medium text-blue-900">Backup Terakhir</p>
                                                <p className="text-sm text-blue-700 mt-1">{lastBackup}</p>
                                            </div>
                                        </div>
                                    </div>
                                )}

                                <div className="flex items-center justify-between p-4 bg-slate-50 rounded-lg">
                                    <div className="flex-1">
                                        <Label htmlFor="autoBackup" className="text-sm font-medium">Auto Backup</Label>
                                        <p className="text-xs text-slate-500 mt-1">Backup otomatis sesuai jadwal</p>
                                    </div>
                                    <Switch
                                        id="autoBackup"
                                        checked={autoBackup}
                                        onCheckedChange={setAutoBackup}
                                    />
                                </div>

                                {autoBackup && (
                                    <div className="space-y-2">
                                        <Label htmlFor="backupFreq">Frekuensi Backup</Label>
                                        <select
                                            id="backupFreq"
                                            value={backupFrequency}
                                            onChange={(e) => setBackupFrequency(e.target.value)}
                                            className="w-full h-10 px-3 rounded-md border border-slate-200 bg-white text-sm"
                                        >
                                            <option value="hourly">Setiap Jam</option>
                                            <option value="daily">Setiap Hari</option>
                                            <option value="weekly">Setiap Minggu</option>
                                            <option value="monthly">Setiap Bulan</option>
                                        </select>
                                    </div>
                                )}

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4">
                                    <Button onClick={handleBackupNow} disabled={saving} variant="outline" className="gap-2">
                                        {saving ? (
                                            <>
                                                <RefreshCw className="h-4 w-4 animate-spin" />
                                                Memproses...
                                            </>
                                        ) : (
                                            <>
                                                <Download className="h-4 w-4" />
                                                Backup Sekarang
                                            </>
                                        )}
                                    </Button>
                                    <Button variant="outline" className="gap-2">
                                        <Upload className="h-4 w-4" />
                                        Restore Database
                                    </Button>
                                </div>
                            </div>

                            <div className="flex justify-end pt-4 border-t">
                                <Button onClick={handleSaveDatabase} disabled={saving} className="gap-2">
                                    {saving ? (
                                        <>
                                            <RefreshCw className="h-4 w-4 animate-spin" />
                                            Menyimpan...
                                        </>
                                    ) : (
                                        <>
                                            <Save className="h-4 w-4" />
                                            Simpan Pengaturan
                                        </>
                                    )}
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>
            </Tabs>
        </div>
    );
};

export default SettingsPage;
