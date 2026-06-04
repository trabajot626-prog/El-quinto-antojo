import { useState } from "react";
import { useNavigate } from "react-router";
import { User, Lock, Eye, EyeOff, AlertCircle } from "lucide-react";
import logoImg from "../../imports/image-1.png";
import { API_URL } from "../lib/api";

export default function Login() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!username || !password) {
      setError("Todos los campos son requeridos");
      return;
    }

    setIsLoading(true);

    try {
      const response = await fetch(`${API_URL}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });

      if (!response.ok) {
        const errorBody = await response.json().catch(() => null);
        setError(errorBody?.error || "Usuario o contraseña incorrectos");
        setPassword("");
        return;
      }

      const session = await response.json();
      localStorage.setItem("el_quinto_antojo_session", JSON.stringify(session));
      navigate("/app");
    } catch {
      setError("No se pudo conectar con el servidor");
      setPassword("");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-black p-4 relative overflow-hidden">
      {/* Fondo con imagen */}
      <div
        className="absolute inset-0 opacity-20"
        style={{
          backgroundImage: `url(${logoImg})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundRepeat: 'no-repeat',
        }}
      />

      <div className="w-full max-w-[400px] bg-black/90 backdrop-blur-lg rounded-2xl p-10 shadow-[0_0_40px_rgba(255,215,0,0.3)] border border-[#FFD700]/20 relative z-10">
        <div className="text-center mb-8">
          <img src={logoImg} alt="El Quinto Antojo" className="w-48 h-48 mx-auto mb-4 object-cover rounded-full border border-[#FFD700]/20" />
          <p className="text-sm text-gray-300">Sistema de Punto de Venta</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <div className="relative">
              <User className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
              <input
                type="text"
                placeholder="Usuario"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full h-11 pl-12 pr-4 bg-[#1a1a1a] border border-[#2a2a2a] rounded-lg text-white placeholder:text-gray-500 focus:outline-none focus:border-[#FFD700] transition-colors"
              />
            </div>
          </div>

          <div>
            <div className="relative">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
              <input
                type={showPassword ? "text" : "password"}
                placeholder="Contraseña"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full h-11 pl-12 pr-12 bg-[#1a1a1a] border border-[#2a2a2a] rounded-lg text-white placeholder:text-gray-500 focus:outline-none focus:border-[#FFD700] transition-colors"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-[#FFD700] transition-colors"
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          {error && (
            <div className="flex items-center gap-2 text-[#E8320A] text-sm">
              <AlertCircle size={16} />
              <span>{error}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={isLoading}
            className="w-full h-12 bg-gradient-to-r from-[#FFD700] to-[#FF8C00] hover:from-[#FFC700] hover:to-[#FF7000] active:from-[#FFB700] active:to-[#FF6000] disabled:opacity-70 text-black font-bold rounded-lg transition-all cursor-pointer shadow-lg shadow-[#FFD700]/30"
          >
            {isLoading ? "INGRESANDO..." : "INICIAR SESIÓN"}
          </button>
        </form>

        <p className="text-xs text-gray-400 text-center mt-6">
          © 2026 El Quinto Antojo
        </p>
      </div>
    </div>
  );
}
