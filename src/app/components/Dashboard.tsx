import { useEffect, useState } from "react";
import { DollarSign, TrendingUp, TrendingDown, Percent, ShoppingCart, Package, History } from "lucide-react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { useNavigate } from "react-router";
import { API_URL, formatMoney } from "../lib/api";
import logoImg from "../../imports/image-1.png";

interface DashboardData {
  stats: {
    ventasHoy: number;
    gastosHoy: number;
    ganancia: number;
    margen: number;
    transaccionesHoy: number;
  };
  salesData: { id: number; day: string; amount: number }[];
  topProducts: { id: number; name: string; qty: number; amount: number }[];
}

const emptyDashboard: DashboardData = {
  stats: {
    ventasHoy: 0,
    gastosHoy: 0,
    ganancia: 0,
    margen: 0,
    transaccionesHoy: 0,
  },
  salesData: [],
  topProducts: [],
};

const money = formatMoney;

export default function Dashboard() {
  const navigate = useNavigate();
  const [dashboard, setDashboard] = useState<DashboardData>(emptyDashboard);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        setError(null);
        const response = await fetch(`${API_URL}/dashboard`);

        if (!response.ok) {
          throw new Error("Error al cargar el panel");
        }

        setDashboard(await response.json());
      } catch (err) {
        setError(err instanceof Error ? err.message : "Error desconocido");
      } finally {
        setLoading(false);
      }
    };

    loadDashboard();
    const interval = setInterval(loadDashboard, 10000);
    return () => clearInterval(interval);
  }, []);

  const stats = [
    {
      label: "Ventas Hoy",
      value: money(dashboard.stats.ventasHoy),
      change: `${dashboard.stats.transaccionesHoy} transacciones`,
      positive: true,
      icon: DollarSign,
    },
    {
      label: "Gastos Hoy",
      value: money(dashboard.stats.gastosHoy),
      change: "",
      positive: false,
      icon: TrendingDown,
    },
    {
      label: "Ganancia",
      value: money(dashboard.stats.ganancia),
      change: "",
      positive: dashboard.stats.ganancia >= 0,
      icon: TrendingUp,
    },
    {
      label: "Margen",
      value: `${dashboard.stats.margen}%`,
      change: "",
      positive: dashboard.stats.margen >= 0,
      icon: Percent,
    },
  ];

  if (loading) {
    return (
      <div className="flex h-full items-center justify-center">
        <div className="text-[#e5e2e1]">Cargando panel...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex h-full items-center justify-center">
        <div className="text-[#E8320A]">Error: {error}</div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <h2 className="text-2xl font-semibold text-[#e5e2e1] mb-6">Panel</h2>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          {stats.map((stat, index) => {
            const Icon = stat.icon;
            return (
              <div key={index} className="bg-[#20201f]/75 backdrop-blur-md border border-white/[0.04] rounded-xl p-4 relative shadow-lg">
                <div className="absolute top-4 right-4">
                  <Icon className="text-[#FFD700]" size={32} />
                </div>
                <p className="text-sm text-[#FF8C00] mb-2">{stat.label}</p>
                <p className="text-3xl font-bold text-[#FFD700] mb-1" style={{ fontFamily: "JetBrains Mono, monospace" }}>
                  {stat.value}
                </p>
                {stat.change && (
                  <p className={`text-xs ${stat.positive ? "text-[#4caf50]" : "text-[#E8320A]"}`}>
                    {stat.change}
                  </p>
                )}
              </div>
            );
          })}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          <div className="bg-[#20201f]/75 backdrop-blur-md border border-white/[0.04] rounded-xl p-6 shadow-lg">
            <h3 className="text-lg font-semibold text-[#e5e2e1] mb-4">Ventas Últimos 7 Días</h3>
            <ResponsiveContainer width="100%" height={250}>
              <LineChart data={dashboard.salesData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#353535" />
                <XAxis dataKey="day" stroke="#FF8C00" />
                <YAxis stroke="#FF8C00" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#20201f",
                    border: "1px solid #353535",
                    borderRadius: "8px",
                    color: "#e5e2e1",
                  }}
                  formatter={(value: number) => money(value)}
                />
                <Line type="monotone" dataKey="amount" stroke="#FFD700" strokeWidth={2} dot={{ fill: "#FFD700" }} />
              </LineChart>
            </ResponsiveContainer>
          </div>

          <div className="bg-[#20201f]/75 backdrop-blur-md border border-white/[0.04] rounded-xl p-6 shadow-lg">
            <h3 className="text-lg font-semibold text-[#e5e2e1] mb-4">Top 5 Productos</h3>
            <div className="overflow-hidden">
              <table className="w-full">
                <thead>
                  <tr className="bg-[#2a2a2a]/60 text-xs text-[#FF8C00]">
                    <th className="px-3 py-2 text-left">#</th>
                    <th className="px-3 py-2 text-left">Nombre</th>
                    <th className="px-3 py-2 text-center">Cantidad</th>
                    <th className="px-3 py-2 text-right">Monto</th>
                  </tr>
                </thead>
                <tbody>
                  {dashboard.topProducts.length === 0 ? (
                    <tr>
                      <td className="px-3 py-6 text-center text-[#FF8C00]" colSpan={4}>
                        Sin ventas registradas
                      </td>
                    </tr>
                  ) : (
                    dashboard.topProducts.map((product, index) => (
                      <tr key={product.id} className="border-b border-[#353535]/50 hover:bg-[#2a2a2a]/40 transition-colors text-sm">
                        <td className="px-3 py-3 text-[#e5e2e1]">{index + 1}</td>
                        <td className="px-3 py-3 text-[#e5e2e1]">{product.name}</td>
                        <td className="px-3 py-3 text-center text-[#e5e2e1]">{product.qty}</td>
                        <td className="px-3 py-3 text-right text-[#FFD700]" style={{ fontFamily: "JetBrains Mono, monospace" }}>
                          {money(product.amount)}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div>
          <h3 className="text-lg font-semibold text-[#e5e2e1] mb-4">Acciones Rápidas</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <button onClick={() => navigate("/app/venta")} className="bg-[#FFD700] hover:bg-[#FFC200] text-[#1a0800] font-semibold py-3 px-6 rounded-lg transition-colors flex items-center justify-center gap-2 cursor-pointer">
              <ShoppingCart size={18} />
              Venta Rápida
            </button>
            <button onClick={() => navigate("/app/gastos")} className="bg-[#FFD700] hover:bg-[#FFC200] text-[#1a0800] font-semibold py-3 px-6 rounded-lg transition-colors flex items-center justify-center gap-2 cursor-pointer">
              <DollarSign size={18} />
              Nuevo Gasto
            </button>
            <button onClick={() => navigate("/app/inventario")} className="bg-[#FFD700] hover:bg-[#FFC200] text-[#1a0800] font-semibold py-3 px-6 rounded-lg transition-colors flex items-center justify-center gap-2 cursor-pointer">
              <Package size={18} />
              Inventario
            </button>
            <button onClick={() => navigate("/app/historial")} className="bg-[#FFD700] hover:bg-[#FFC200] text-[#1a0800] font-semibold py-3 px-6 rounded-lg transition-colors flex items-center justify-center gap-2 cursor-pointer">
              <History size={18} />
              Historial
            </button>
          </div>
        </div>
      </div>
    );
}
