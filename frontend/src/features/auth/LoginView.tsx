import React, { useState } from 'react';
import { FluentInput } from '../../components/ui/FluentInput';
import { FluentButton } from '../../components/ui/FluentButton';
import { api } from '../../services/api';

interface LoginViewProps {
    onLogin: (user: any) => void;
}

export const LoginView: React.FC<LoginViewProps> = ({ onLogin }) => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleLogin = async () => {
        setError('');
        setLoading(true);
        try {
            const response = await api.login({ email, password }) as any;
            onLogin(response.usuario);
        } catch (err: any) {
            setError(err.message || 'Error al iniciar sesión');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen w-full flex items-center justify-center p-4 bg-cover bg-center relative" style={{ backgroundImage: "url('https://images.unsplash.com/photo-1579546929518-9e396f3cc809?ixlib=rb-4.0.3&auto=format&fit=crop&w=2070&q=80')" }}>
            <div className="absolute inset-0 bg-white/40 backdrop-blur-sm z-0"></div>
            <div className="relative z-10 bg-white p-10 rounded-[8px] shadow-2xl w-full max-w-[440px]">
                <div className="flex items-center gap-2 mb-8">
                    <div className="grid grid-cols-2 gap-0.5">
                        <div className="w-2.5 h-2.5 bg-[#F25022]"></div>
                        <div className="w-2.5 h-2.5 bg-[#7FBA00]"></div>
                        <div className="w-2.5 h-2.5 bg-[#00A4EF]"></div>
                        <div className="w-2.5 h-2.5 bg-[#FFB900]"></div>
                    </div>
                    <span className="font-semibold text-xl text-[#5E5E5E]">360 Evaluation</span>
                </div>
                <h1 className="text-2xl font-bold text-[#1b1b1b] mb-2">Iniciar sesión</h1>
                <p className="text-sm text-[#242424] mb-6">Prosiga a su portal de evaluación</p>

                {error && (
                    <div className="bg-red-50 text-red-600 p-3 rounded mb-4 text-sm">
                        {error}
                    </div>
                )}

                <FluentInput
                    type="email"
                    label="Correo electrónico"
                    placeholder="usuario@empresa.com"
                    value={email}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setEmail(e.target.value)}
                />
                <FluentInput
                    type="password"
                    placeholder="Contraseña"
                    label="Contraseña"
                    value={password}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setPassword(e.target.value)}
                />
                <div className="flex justify-end gap-3 mt-8">
                    <FluentButton
                        onClick={handleLogin}
                        primary
                        className="w-32 shadow-md"
                        disabled={loading}
                    >
                        {loading ? 'Cargando...' : 'Siguiente'}
                    </FluentButton>
                </div>
            </div>
        </div>
    );
};
