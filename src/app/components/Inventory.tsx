import { useState } from "react";
import { Edit2, CheckCircle, AlertTriangle, XCircle, RotateCcw } from "lucide-react";
import { useInventory } from "../context/InventoryContext";
import { formatMoney } from "../lib/api";

export default function Inventory() {
  const { inventory, loading, error, updateStock } = useInventory();
  const [filter, setFilter] = useState<"all" | "stock" | "low" | "out">("all");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<(typeof inventory)[0] | null>(null);
  const [newStock, setNewStock] = useState(0);

  const getStatus = (stock: number, minStock: number) => {
    if (stock === 0) return "out";
    if (stock <= minStock) return "low";
    return "stock";
  };

  const filteredItems = inventory.filter((item) => {
    const status = getStatus(item.stock, item.minimo_stock);
    if (filter === "all") return true;
    return status === filter;
  });

  const openAdjustModal = (item: (typeof inventory)[0]) => {
    setEditingItem(item);
    setNewStock(item.stock);
    setIsModalOpen(true);
  };

  const handleAdjustStock = (e: React.FormEvent) => {
    e.preventDefault();

    if (!editingItem) return;

    updateStock(editingItem.id, newStock);
    setIsModalOpen(false);
  };

  const resetStock = (id: number) => {
    const item = inventory.find((i) => i.id === id);
    if (item) {
      updateStock(id, item.minimo_stock * 3);
    }
  };

  const getStatusBadge = (stock: number, minStock: number) => {
    const status = getStatus(stock, minStock);

    switch (status) {
      case "stock":
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-xs font-semibold rounded-full shadow-sm">
            <CheckCircle size={12} />
            Cantidad Suficiente
          </span>
        );
      case "low":
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#FFD700]/10 text-[#FFD700] border border-[#FFD700]/20 text-xs font-semibold rounded-full shadow-sm">
            <AlertTriangle size={12} />
            Cantidad Baja
          </span>
        );
      case "out":
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#E8320A]/10 text-red-400 border border-[#E8320A]/20 text-xs font-semibold rounded-full shadow-sm">
            <XCircle size={12} />
            Agotado
          </span>
        );
    }
  };

  if (loading) {
    return (
      <div className="flex h-full items-center justify-center">
        <div className="text-[#e5e2e1]">Cargando inventario...</div>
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
      <h2 className="text-2xl font-semibold text-[#e5e2e1] mb-6">Inventario</h2>

      {/* Filters */}
      <div className="flex flex-wrap gap-2 mb-6">
        <button
          onClick={() => setFilter("all")}
          className={`px-4 py-2.5 rounded-lg text-sm font-medium transition-all duration-300 cursor-pointer ${
            filter === "all"
              ? "bg-[#FFD700] text-[#1a0800] shadow-lg shadow-[#FFD700]/25 font-bold"
              : "bg-[#20201f]/60 text-[#e5e2e1] border border-white/[0.03] hover:bg-[#2a2a2a]/80"
          }`}
        >
          Todos ({inventory.length})
        </button>
        <button
          onClick={() => setFilter("stock")}
          className={`px-4 py-2.5 rounded-lg text-sm font-medium transition-all duration-300 cursor-pointer ${
            filter === "stock"
              ? "bg-emerald-500 text-white shadow-lg shadow-emerald-500/25 font-bold"
              : "bg-[#20201f]/60 text-[#e5e2e1] border border-white/[0.03] hover:bg-[#2a2a2a]/80"
          }`}
        >
          Cantidad Suficiente ({inventory.filter((i) => getStatus(i.stock, i.minimo_stock) === "stock").length})
        </button>
        <button
          onClick={() => setFilter("low")}
          className={`px-4 py-2.5 rounded-lg text-sm font-medium transition-all duration-300 cursor-pointer ${
            filter === "low"
              ? "bg-[#FFD700] text-[#131313] shadow-lg shadow-[#FFD700]/25 font-bold"
              : "bg-[#20201f]/60 text-[#e5e2e1] border border-white/[0.03] hover:bg-[#2a2a2a]/80"
          }`}
        >
          Cantidad Baja ({inventory.filter((i) => getStatus(i.stock, i.minimo_stock) === "low").length})
        </button>
        <button
          onClick={() => setFilter("out")}
          className={`px-4 py-2.5 rounded-lg text-sm font-medium transition-all duration-300 cursor-pointer ${
            filter === "out"
              ? "bg-[#E8320A] text-white shadow-lg shadow-red-500/25 font-bold"
              : "bg-[#20201f]/60 text-[#e5e2e1] border border-white/[0.03] hover:bg-[#2a2a2a]/80"
          }`}
        >
          Agotados ({inventory.filter((i) => getStatus(i.stock, i.minimo_stock) === "out").length})
        </button>
      </div>

      {/* Table Card */}
      <div className="bg-[#20201f]/50 backdrop-blur-md border border-white/[0.04] rounded-2xl shadow-xl overflow-hidden mb-6">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr className="border-b border-white/[0.04] bg-white/[0.01] text-xs text-[#FF8C00] uppercase tracking-wider">
                <th className="text-left py-4 px-6 font-semibold">Producto</th>
                <th className="text-left py-4 px-6 font-semibold">Categoría</th>
                <th className="text-center py-4 px-6 font-semibold">Cantidad</th>
                <th className="text-center py-4 px-6 font-semibold">Mín.</th>
                <th className="text-right py-4 px-6 font-semibold">Precio</th>
                <th className="text-center py-4 px-6 font-semibold">Estado</th>
                <th className="text-center py-4 px-6 font-semibold">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.02]">
              {filteredItems.length === 0 ? (
                <tr>
                  <td className="py-8 px-6 text-center text-gray-400 text-sm font-medium" colSpan={7}>
                    No hay productos en esta categoría
                  </td>
                </tr>
              ) : (
                filteredItems.map((item) => (
                  <tr key={item.id} className="hover:bg-white/[0.02] transition-colors duration-200">
                    <td className="py-4 px-6 text-[#e5e2e1] font-semibold">{item.nombre}</td>
                    <td className="py-4 px-6 text-gray-400 text-sm">{item.categoria}</td>
                    <td className="py-4 px-6 text-center">
                      <span className={`font-mono text-lg font-bold ${item.stock <= item.minimo_stock ? 'text-red-400' : 'text-emerald-400'}`}>
                        {item.stock}
                      </span>
                    </td>
                    <td className="py-4 px-6 text-center text-gray-400 font-mono">{item.minimo_stock}</td>
                    <td className="py-4 px-6 text-right text-[#FFD700] font-mono font-medium">{formatMoney(item.precio)}</td>
                    <td className="py-4 px-6 text-center">
                      {getStatusBadge(item.stock, item.minimo_stock)}
                    </td>
                    <td className="py-4 px-6 text-center">
                      <div className="flex justify-center gap-2">
                        <button
                          onClick={() => openAdjustModal(item)}
                          className="p-2 bg-white/[0.04] hover:bg-[#FFD700] text-gray-300 hover:text-black rounded-lg transition-all duration-300 cursor-pointer"
                          title="Editar cantidad"
                        >
                          <Edit2 size={15} />
                        </button>
                        <button
                          onClick={() => resetStock(item.id)}
                          className="p-2 bg-white/[0.04] hover:bg-emerald-500/20 text-emerald-400 rounded-lg transition-all duration-300 cursor-pointer"
                          title="Resurtir (3x mínimo)"
                        >
                          <RotateCcw size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/75 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-[#1e1e1d]/90 backdrop-blur-xl rounded-2xl p-6 w-[400px] border border-white/[0.08] shadow-2xl relative">
            <h3 className="text-xl font-bold text-white mb-1.5">Ajustar Cantidad</h3>
            <p className="text-sm text-gray-400 mb-6">Modifica la cantidad disponible del producto.</p>
            
            <form onSubmit={handleAdjustStock} className="space-y-5">
              <div className="bg-white/[0.02] border border-white/[0.04] rounded-xl p-4">
                <span className="block text-xs text-[#FF8C00] uppercase font-semibold tracking-wider mb-1">Producto</span>
                <span className="text-lg font-bold text-white">{editingItem?.nombre}</span>
                <span className="block text-xs text-gray-400 mt-1">Categoría: {editingItem?.categoria}</span>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-300 mb-2">Nueva Cantidad en Stock:</label>
                <div className="relative">
                  <input
                    type="number"
                    value={newStock}
                    onChange={(e) => setNewStock(Math.max(0, Number(e.target.value)))}
                    className="w-full h-12 pl-4 pr-12 bg-[#131313] border border-white/[0.08] rounded-xl text-white font-mono text-lg focus:outline-none focus:border-[#FFD700] transition-colors"
                    min={0}
                    autoFocus
                  />
                  <span className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 font-medium">Uds</span>
                </div>
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="flex-1 h-11 bg-white/[0.04] hover:bg-white/[0.08] text-white border border-white/[0.05] rounded-xl transition-all font-medium cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="flex-1 h-11 bg-gradient-to-r from-[#FFD700] to-[#FF8C00] hover:from-[#FFC700] hover:to-[#FF7000] text-black font-bold rounded-xl transition-all shadow-lg shadow-[#FFD700]/10 cursor-pointer"
                >
                  Guardar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
