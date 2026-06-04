import { useState, useEffect } from "react";
import { Search, FileText, Printer, Eye } from "lucide-react";
import { API_URL, formatMoney } from "../lib/api";

interface SaleItem {
  nombre: string;
  cantidad: number;
  precio_unitario: number;
}

interface Sale {
  id: number;
  fecha: string;
  detalles: SaleItem[];
  total: number;
  metodo_pago: "efectivo" | "tarjeta";
}

export default function SalesHistory() {
  const [sales, setSales] = useState<Sale[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [period, setPeriod] = useState("Hoy");
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedSale, setSelectedSale] = useState<Sale | null>(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);

  // Cargar ventas desde el backend
  useEffect(() => {
    const loadSales = async () => {
      try {
        setLoading(true);
        setError(null);
        const response = await fetch(`${API_URL}/ventas`);
        
        if (!response.ok) {
          throw new Error('Error al cargar ventas');
        }
        
        const data = await response.json();
        setSales(data);
      } catch (err) {
        const errorMsg = err instanceof Error ? err.message : 'Error desconocido';
        setError(errorMsg);
        console.error('Error al cargar ventas:', errorMsg);
      } finally {
        setLoading(false);
      }
    };

    loadSales();
    // Recargar cada 5 segundos para actualización en tiempo real
    const interval = setInterval(loadSales, 5000);
    return () => clearInterval(interval);
  }, []);

  const filteredSales = sales.filter((sale) => {
    const saleDate = new Date(sale.fecha);
    const now = new Date();
    const query = searchTerm.trim().toLowerCase();
    const matchesSearch =
      !query ||
      sale.id.toString().includes(query) ||
      sale.detalles.some((item) => item.nombre.toLowerCase().includes(query));

    if (!matchesSearch) return false;

    if (period === "Hoy") {
      return saleDate.toDateString() === now.toDateString();
    }

    if (period === "Semana") {
      const weekAgo = new Date(now);
      weekAgo.setDate(now.getDate() - 6);
      weekAgo.setHours(0, 0, 0, 0);
      return saleDate >= weekAgo;
    }

    if (period === "Mes") {
      return saleDate.getMonth() === now.getMonth() && saleDate.getFullYear() === now.getFullYear();
    }

    return true;
  });

  const totalSales = filteredSales.reduce((sum, sale) => sum + Number(sale.total), 0);
  const totalTransactions = filteredSales.length;
  const averageTicket = totalTransactions > 0 ? totalSales / totalTransactions : 0;

  const exportCsv = () => {
    const rows = [
      ["ID", "Fecha", "Hora", "Pago", "Total", "Productos"],
      ...filteredSales.map((sale) => [
        sale.id,
        new Date(sale.fecha).toLocaleDateString("es-CO"),
        formatTime(sale.fecha),
        sale.metodo_pago,
        Number(sale.total),
        sale.detalles.map((item) => `${item.nombre} x${item.cantidad}`).join(" | "),
      ]),
    ];
    const csv = rows.map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `ventas-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const getPaymentIcon = (method: string) => {
    switch (method?.toLowerCase()) {
      case "efectivo":
        return <span className="text-[#FFD700]">💵</span>;
      case "tarjeta":
        return <span className="text-[#6b9eff]">🏧</span>;
      case "ambos":
        return <span>💵🏧</span>;
      default:
        return <span>💳</span>;
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    if (date.toDateString() === today.toDateString()) return "HOY";
    if (date.toDateString() === yesterday.toDateString()) return "AYER";
    return date.toLocaleDateString('es-CO', { month: 'short', day: 'numeric' }).toUpperCase();
  };

  const formatTime = (dateString: string) => {
    return new Date(dateString).toLocaleTimeString('es-CO', { hour: '2-digit', minute: '2-digit' });
  };

  if (loading) {
    return (
      <div className="flex h-full items-center justify-center">
        <div className="text-[#e5e2e1]">Cargando ventas...</div>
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
      <h2 className="text-2xl font-semibold text-[#e5e2e1] mb-6">Historial de Ventas</h2>

      {/* Period and Actions */}
      <div className="flex flex-wrap gap-4 mb-6">
        <div className="flex gap-2">
          {["Hoy", "Semana", "Mes", "Todo"].map((p) => (
            <button
              key={p}
              onClick={() => setPeriod(p)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                period === p
                  ? "bg-[#FFD700] text-[#1a0800]"
                  : "bg-[#20201f] text-[#e5e2e1] hover:bg-[#2a2a2a]"
              }`}
            >
              {p}
            </button>
          ))}
        </div>

        <div className="flex gap-2 ml-auto">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-[#FF8C00]" size={16} />
            <input
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Buscar"
              className="h-10 w-44 rounded-lg border border-[#353535] bg-[#20201f] pl-9 pr-3 text-sm text-[#e5e2e1] placeholder:text-[#666] focus:outline-none focus:border-[#FFD700]"
            />
          </div>
          <button onClick={exportCsv} className="px-4 py-2 bg-[#20201f] hover:bg-[#2a2a2a] text-[#e5e2e1] rounded-lg transition-colors flex items-center gap-2">
            <FileText size={16} />
            Exportar
          </button>
          <button onClick={() => window.print()} className="px-4 py-2 bg-[#20201f] hover:bg-[#2a2a2a] text-[#e5e2e1] rounded-lg transition-colors flex items-center gap-2">
            <Printer size={16} />
            Imprimir
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className="bg-[#20201f] rounded-xl p-4">
          <p className="text-sm text-[#FF8C00] mb-2">TOTAL VENTAS</p>
          <p className="text-3xl font-bold text-[#FFD700]" style={{ fontFamily: 'JetBrains Mono, monospace' }}>
            {formatMoney(totalSales)}
          </p>
        </div>
        <div className="bg-[#20201f] rounded-xl p-4">
          <p className="text-sm text-[#FF8C00] mb-2">TRANSACCIONES</p>
          <p className="text-3xl font-bold text-[#FFD700]" style={{ fontFamily: 'JetBrains Mono, monospace' }}>
            {totalTransactions}
          </p>
        </div>
        <div className="bg-[#20201f] rounded-xl p-4">
          <p className="text-sm text-[#FF8C00] mb-2">TICKET PROMEDIO</p>
          <p className="text-3xl font-bold text-[#FFD700]" style={{ fontFamily: 'JetBrains Mono, monospace' }}>
            {formatMoney(Math.round(averageTicket))}
          </p>
        </div>
      </div>

      {/* Sales Table */}
      <div className="bg-[#20201f] rounded-xl overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="bg-[#2a2a2a] text-sm text-[#FF8C00]">
              <th className="px-4 py-3 text-center w-16">#</th>
              <th className="px-4 py-3 text-left">Fecha</th>
              <th className="px-4 py-3 text-left">Hora</th>
              <th className="px-4 py-3 text-center">Productos</th>
              <th className="px-4 py-3 text-right">Total</th>
              <th className="px-4 py-3 text-center">Pago</th>
              <th className="px-4 py-3 text-center w-24">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {filteredSales.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-8 text-center text-[#FF8C00]">
                  Sin ventas para este filtro
                </td>
              </tr>
            ) : (
              filteredSales.map((sale, index) => (
                <tr key={sale.id} className="border-b border-[#353535] hover:bg-[#2a2a2a] transition-colors">
                  <td className="px-4 py-4 text-center text-[#e5e2e1] font-mono">{index + 1}</td>
                  <td className="px-4 py-4 text-[#e5e2e1] font-mono">{formatDate(sale.fecha)}</td>
                  <td className="px-4 py-4 text-[#e5e2e1] font-mono">{formatTime(sale.fecha)}</td>
                  <td className="px-4 py-4 text-center text-[#e5e2e1]">
                    {sale.detalles.length} {sale.detalles.length === 1 ? "item" : "items"}
                  </td>
                  <td className="px-4 py-4 text-right text-[#FFD700] font-mono">
                    {formatMoney(Number(sale.total))}
                  </td>
                  <td className="px-4 py-4 text-center text-2xl">{getPaymentIcon(sale.metodo_pago)}</td>
                  <td className="px-4 py-4">
                    <div className="flex items-center justify-center gap-2">
                      <button
                        onClick={() => {
                          setSelectedSale(sale);
                          setIsDetailModalOpen(true);
                        }}
                        className="p-2 text-[#FFD700] hover:bg-[#353535] rounded transition-colors"
                        title="Ver detalle"
                      >
                        <Eye size={16} />
                      </button>
                      <button onClick={() => window.print()} className="p-2 text-[#e5e2e1] hover:bg-[#353535] rounded transition-colors" title="Imprimir">
                        <Printer size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className="flex justify-center items-center gap-4 mt-6">
        <button className="px-4 py-2 bg-[#20201f] hover:bg-[#2a2a2a] text-[#e5e2e1] rounded-lg transition-colors">
          &lt; Anterior
        </button>
        <span className="text-[#e5e2e1]">Página 1 de 1</span>
        <button className="px-4 py-2 bg-[#20201f] hover:bg-[#2a2a2a] text-[#e5e2e1] rounded-lg transition-colors">
          Siguiente &gt;
        </button>
      </div>

      {/* Detail Modal */}
      {isDetailModalOpen && selectedSale && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
          <div className="bg-[#20201f] rounded-xl p-6 w-full max-w-md">
            <h3 className="text-xl font-semibold text-[#e5e2e1] mb-4">
              VENTA #{selectedSale.id} - {formatDate(selectedSale.fecha)} {formatTime(selectedSale.fecha)}
            </h3>

            <div className="space-y-3 mb-6">
              {selectedSale.detalles.map((item, index) => (
                <div key={index} className="flex justify-between items-center text-[#e5e2e1]">
                  <span>
                    {index + 1}. {item.nombre} x{item.cantidad}
                  </span>
                  <span className="font-mono">{formatMoney(Number(item.precio_unitario) * item.cantidad)}</span>
                </div>
              ))}
            </div>

            <div className="border-t border-[#353535] pt-4 space-y-2 mb-4">
              <div className="flex justify-between text-lg font-bold text-[#FFD700]">
                <span>TOTAL:</span>
                <span className="font-mono">{formatMoney(Number(selectedSale.total))}</span>
              </div>
            </div>

            <div className="space-y-2 mb-6 text-sm text-[#e5e2e1]">
              <div className="flex justify-between">
                <span>PAGO:</span>
                <span className="uppercase">{selectedSale.metodo_pago}</span>
              </div>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => setIsDetailModalOpen(false)}
                className="flex-1 h-11 bg-[#666] hover:bg-[#777] text-white font-semibold rounded-lg transition-colors"
              >
                CERRAR
              </button>
              <button className="flex-1 h-11 bg-[#FFD700] hover:bg-[#FFC200] text-[#1a0800] font-semibold rounded-lg transition-colors flex items-center justify-center gap-2">
                <Printer size={16} />
                IMPRIMIR
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
