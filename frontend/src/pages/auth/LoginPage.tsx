import React, { useState } from 'react';
import { useAuth, Role } from '@/contexts/AuthContext';
import { useTenantStore } from '@/hooks/use-tenant-store';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Eye, EyeOff, Loader2, Lock, Mail, ShieldCheck, AlertCircle } from 'lucide-react';

const LoginPage = () => {
    const { login } = useAuth();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setIsLoading(true);

        try {
            await login(email, password);
        } catch (err: unknown) {
            const errorMessage = err instanceof Error && 'response' in err
                ? (err as { response?: { data?: { message?: string } } }).response?.data?.message
                : undefined;
            setError(errorMessage || 'Gagal login. Periksa email dan password Anda.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-blue-50 via-slate-50 to-indigo-50 p-4 relative overflow-hidden">
            {/* Decorative Background Elements */}
            <div className="absolute -top-40 -right-40 h-80 w-80 rounded-full bg-blue-200 blur-3xl opacity-30" />
            <div className="absolute -bottom-40 -left-40 h-80 w-80 rounded-full bg-indigo-200 blur-3xl opacity-30" />

            <Card className="w-full max-w-md shadow-xl border-slate-200 relative z-10 backdrop-blur-sm bg-white/95">
                <CardHeader className="text-center space-y-3 pb-6">

                    <CardTitle className="text-2xl font-bold tracking-tight text-slate-900">
                        Sistem Antrian
                    </CardTitle>
                    <CardDescription className="text-slate-600">
                        Masuk untuk mengelola layanan dan antrian
                    </CardDescription>
                </CardHeader>

                <CardContent className="pb-6">
                    <form onSubmit={handleLogin} className="space-y-5">
                        {error && (
                            <div className="flex items-center gap-2 rounded-lg bg-red-50 p-3.5 text-sm text-red-700 border border-red-200 animate-in fade-in slide-in-from-top-1 duration-300">
                                <AlertCircle className="h-4 w-4 flex-shrink-0" />
                                <span>{error}</span>
                            </div>
                        )}

                        <div className="space-y-2">
                            <Label htmlFor="email" className="text-slate-700 font-medium">Email</Label>
                            <div className="relative">
                                <Mail className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                                <Input
                                    id="email"
                                    type="email"
                                    placeholder="nama@perusahaan.com"
                                    className="pl-10 h-10 bg-slate-50/50 border-slate-200 focus:bg-white focus:border-blue-400 focus:ring-2 focus:ring-blue-100 transition-all"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    required
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="password" className="text-slate-700 font-medium">Password</Label>
                            <div className="relative">
                                <Lock className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                                <Input
                                    id="password"
                                    type={showPassword ? "text" : "password"}
                                    placeholder="••••••••"
                                    className="pl-10 pr-10 h-10 bg-slate-50/50 border-slate-200 focus:bg-white focus:border-blue-400 focus:ring-2 focus:ring-blue-100 transition-all"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    required
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600 focus:outline-none transition-colors"
                                    tabIndex={-1}
                                >
                                    {showPassword ? (
                                        <EyeOff className="h-4 w-4" />
                                    ) : (
                                        <Eye className="h-4 w-4" />
                                    )}
                                </button>
                            </div>
                        </div>

                        <Button
                            type="submit"
                            className="w-full h-10 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 shadow-lg shadow-blue-200 hover:shadow-blue-300 transition-all font-medium"
                            disabled={isLoading}
                        >
                            {isLoading ? (
                                <>
                                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                    Memproses...
                                </>
                            ) : (
                                'Masuk'
                            )}
                        </Button>
                    </form>
                </CardContent>

                <CardFooter className="flex flex-col gap-3 border-t border-slate-100 bg-slate-50/50 pt-6">
                    <div className="w-full">
                        <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3 text-center">Akun Demo</p>
                        <div className="space-y-2 text-xs">
                            <div className="flex justify-between items-center bg-white px-3 py-2 rounded-md border border-slate-200 hover:border-blue-200 transition-colors">
                                <span className="text-slate-600 font-medium">Super Admin</span>
                                <code className="bg-blue-50 text-blue-700 px-2 py-0.5 rounded text-[10px] font-mono">superadmin@example.com</code>
                            </div>
                            <div className="flex justify-between items-center bg-white px-3 py-2 rounded-md border border-slate-200 hover:border-blue-200 transition-colors">
                                <span className="text-slate-600 font-medium">Admin</span>
                                <code className="bg-blue-50 text-blue-700 px-2 py-0.5 rounded text-[10px] font-mono">admin@example.com</code>
                            </div>
                            <div className="flex justify-between items-center bg-white px-3 py-2 rounded-md border border-slate-200 hover:border-blue-200 transition-colors">
                                <span className="text-slate-600 font-medium">Operator</span>
                                <code className="bg-blue-50 text-blue-700 px-2 py-0.5 rounded text-[10px] font-mono">operator@example.com</code>
                            </div>
                        </div>
                        <p className="mt-3 text-center text-[10px] text-slate-400">
                            Password default: <span className="font-mono font-semibold text-slate-500">password</span>
                        </p>
                    </div>
                </CardFooter>
            </Card>

            <div className="absolute bottom-4 text-center text-xs text-slate-400 z-10">
                &copy; {new Date().getFullYear()} Sistem Antrian Terpadu
            </div>
        </div>
    );
};

export default LoginPage;
