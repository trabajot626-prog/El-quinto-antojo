import { useEffect, useMemo, useState } from "react";
import { Plus, Edit2, X } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { API_URL, formatMoney, formatPriceInput, parsePriceInput } from "../lib/api";

interface Expense {
  id: number;
  descripcion: string;
  monto: number;
  tipo: string;
  fecha: string;
}

interface ExpenseForm {
  descripcion: string;
  monto: number;
  tipo: string;
  fecha: string;
}

/** Devuelve la fecha de HOY en hora local como "YYYY-MM-DD" (no UTC) */
const todayInputValue = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

/** Parsea fecha de MySQL ("YYYY-MM-DD HH:MM:SS" o ISO) de forma segura */
const parseExpDate = (fecha: string): Date => new Date(fecha.replace(" ", "T"));

/** Compara si dos Date caen en el mismo día local */
const isSameLocalDay = (a: Date, b: Date) =>
  a.getFullYear() === b.getFullYear() &&
  a.getMonth() === b.getMonth() &&
  a.getDate() === b.getDate();
const money = formatMoney;

export default function Expenses() {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [period, setPeriod] = useState("Hoy");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null);
  const [formData, setFormData] = useState<ExpenseForm>({
    descripcion: "",
    monto: 0,
    tipo: "comida",
    fecha: todayInputValue(),
  });
  const [expenseTypes, setExpenseTypes] = useState(["comida", "servicios", "empleados", "otros"]);
  const [newType, setNewType] = useState("");
  const [showNewTypeInput, setShowNewTypeInput] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);

  const loadExpenses = async () => {
    try {
      setError(null);
      const response = await fetch(`${API_URL}/gastos`);

      if (!response.ok) {
        throw new Error("Error al cargar gastos");
      }

      const data = await response.json();
      setExpenses(data.map((expense: Expense) => ({ ...expense, monto: Number(expense.monto) })));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error desconocido");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadExpenses();
  }, []);

  useEffect(() => {
    const types = Array.from(new Set([...expenseTypes, ...expenses.map((expense) => expense.tipo)]));
    setExpenseTypes(types);
  }, [expenses]);

  const filteredExpenses = useMemo(() => {
    const now = new Date();

    return expenses.filter((expense) => {
      const date = parseExpDate(expense.fecha);

      if (period === "Hoy") {
        return isSameLocalDay(date, now);
      }

      if (period === "Semana") {
        const weekAgo = new Date(now);
        weekAgo.setDate(now.getDate() - 6);
        weekAgo.setHours(0, 0, 0, 0);
        return date >= weekAgo;
      }

      if (period === "Mes") {
        return date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear();
      }

      return true;
    });
  }, [expenses, period]);

  const chartData = useMemo(() => {
    return Array.from({ length: 7 }, (_, index) => {
      const date = new Date();
      date.setHours(0, 0, 0, 0);
      date.setDate(date.getDate() - (6 - index));
      const total = expenses
        .filter((expense) => isSameLocalDay(parseExpDate(expense.fecha), date))
        .reduce((sum, expense) => sum + Number(expense.monto), 0);

      return {
        id: index,
        day: date.toLocaleDateString("es-CO", { weekday: "short" }).replace(".", "").toUpperCase(),
        amount: total,
      };
    });
  }, [expenses]);

  const todayTotal = expenses
    .filter((expense) => isSameLocalDay(parseExpDate(expense.fecha), new Date()))
    .reduce((sum, expense) => sum + expense.monto, 0);
  const weekTotal = chartData.reduce((sum, day) => sum + day.amount, 0);
  const monthTotal = expenses
    .filter((expense) => {
      const date = parseExpDate(expense.fecha);
      const now = new Date();
      return date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear();
    })
    .reduce((sum, expense) => sum + expense.monto, 0);

  const stats = [
    { label: "HOY", value: money(todayTotal) },
    { label: "SEMANA", value: money(weekTotal) },
    { label: "MES", value: money(monthTotal) },
    { label: "PROM/DÍA", value: money(weekTotal / 7) },
  ];

  const openAddModal = () => {
    setEditingExpense(null);
    setFormData({ descripcion: "", monto: 0, tipo: "comida", fecha: todayInputValue() });
    setShowNewTypeInput(false);
    setNewType("");
    setFormError("");
    setIsModalOpen(true);
  };

  const openEditModal = (expense: Expense) => {
    setEditingExpense(expense);
    const d = parseExpDate(expense.fecha);
    setFormData({
      descripcion: expense.descripcion,
      monto: Number(expense.monto),
      tipo: expense.tipo,
      fecha: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`,
    });
    setShowNewTypeInput(false);
    setNewType("");
    setFormError("");
    setIsModalOpen(true);
  };

  const handleAddType = () => {
    const newTypeValue = newType.trim().toLowerCase();
    if (!newTypeValue || expenseTypes.includes(newTypeValue)) return;

    setExpenseTypes([...expenseTypes, newTypeValue]);
    setFormData({ ...formData, tipo: newTypeValue });
    setNewType("");
    setShowNewTypeInput(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");

    if (!formData.descripcion.trim() || formData.monto <= 0) {
      setFormError("Completa descripción y monto");
      return;
    }

    setSaving(true);

    try {
      const response = await fetch(`${API_URL}/gastos${editingExpense ? `/${editingExpense.id}` : ""}`, {
        method: editingExpense ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (!response.ok) {
        const errorBody = await response.json().catch(() => null);
        throw new Error(errorBody?.error || "No se pudo guardar el gasto");
      }

      await loadExpenses();
      setIsModalOpen(false);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "No se pudo guardar el gasto");
    } finally {
      setSaving(false);
    }
  };

  const deleteExpense = async (id: number) => {
    if (!confirm("¿Estás seguro de eliminar este gasto?")) return;

    const response = await fetch(`${API_URL}/gastos/${id}`, { method: "DELETE" });
    if (response.ok) {
      await loadExpenses();
    }
  };

  const getTypeBadge = (type: string) => {
    const badges: Record<string, { bg: string; text: string; icon: string }> = {
      comida: { bg: "#FFD700", text: "#1a0800", icon: "🍔" },
      servicios: { bg: "#ffb59d", text: "#131313", icon: "⚡" },
      empleados: { bg: "#FFD700", text: "#131313", icon: "👥" },
      otros: { bg: "#999", text: "#fff", icon: "📦" },
    };

    const badge = badges[type] || { bg: "#666", text: "#fff", icon: "📋" };
    const label = type.charAt(0).toUpperCase() + type.slice(1);

    return (
      <span className="inline-block px-3 py-1 text-xs rounded-full" style={{ backgroundColor: badge.bg, color: badge.text }}>
        {badge.icon} {label}
      </span>
    );
  };

  if (loading) {
    return (
      <div className="flex h-full items-center justify-center">
        <div className="text-[#e5e2e1]">Cargando gastos...</div>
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
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-semibold text-[#e5e2e1]">Gastos</h2>
        <button onClick={openAddModal} className="bg-[#FFD700] hover:bg-[#FFC200] text-[#1a0800] font-semibold py-2 px-4 rounded-lg transition-colors flex items-center gap-2">
          <Plus size={18} />
          Registrar Gasto
        </button>
      </div>

      <div className="flex gap-2 mb-6">
        {["Hoy", "Semana", "Mes", "Todo"].map((p) => (
          <button
            key={p}
            onClick={() => setPeriod(p)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              period === p ? "bg-[#FFD700] text-[#1a0800]" : "bg-[#20201f] text-[#e5e2e1] hover:bg-[#2a2a2a]"
            }`}
          >
            {p}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {stats.map((stat, index) => (
          <div key={index} className="bg-[#20201f] rounded-xl p-4">
            <p className="text-sm text-[#FF8C00] mb-2">{stat.label}</p>
            <p className="text-2xl font-bold text-[#FFD700]" style={{ fontFamily: "JetBrains Mono, monospace" }}>
              {stat.value}
            </p>
          </div>
        ))}
      </div>

      <div className="bg-[#20201f] rounded-xl p-6 mb-6">
        <h3 className="text-lg font-semibold text-[#e5e2e1] mb-4">Gastos Últimos 7 Días</h3>
        <ResponsiveContainer width="100%" height={250}>
          <BarChart data={chartData}>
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
            <Bar dataKey="amount" fill="#FFD700" radius={[8, 8, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="bg-[#20201f] rounded-xl overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="bg-[#2a2a2a] text-sm text-[#FF8C00]">
              <th className="px-4 py-3 text-left">Fecha</th>
              <th className="px-4 py-3 text-left">Descripción</th>
              <th className="px-4 py-3 text-right">Monto</th>
              <th className="px-4 py-3 text-center">Tipo</th>
              <th className="px-4 py-3 text-center w-24">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {filteredExpenses.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-[#FF8C00]">
                  Sin gastos para este periodo
                </td>
              </tr>
            ) : (
              filteredExpenses.map((expense) => (
                <tr key={expense.id} className="border-b border-[#353535] hover:bg-[#2a2a2a] transition-colors">
                  <td className="px-4 py-4">
                    <div className="text-[#e5e2e1]">
                      <div className="font-semibold">{parseExpDate(expense.fecha).toLocaleDateString("es-CO")}</div>
                      <div className="text-xs text-[#FF8C00]">{parseExpDate(expense.fecha).toLocaleTimeString("es-CO", { hour: "2-digit", minute: "2-digit" })}</div>
                    </div>
                  </td>
                  <td className="px-4 py-4 text-[#e5e2e1]">{expense.descripcion}</td>
                  <td className="px-4 py-4 text-right text-[#FFD700] font-mono">{money(expense.monto)}</td>
                  <td className="px-4 py-4 text-center">{getTypeBadge(expense.tipo)}</td>
                  <td className="px-4 py-4">
                    <div className="flex items-center justify-center gap-2">
                      <button onClick={() => openEditModal(expense)} className="p-2 text-[#FFD700] hover:bg-[#353535] rounded transition-colors" title="Editar">
                        <Edit2 size={16} />
                      </button>
                      <button onClick={() => deleteExpense(expense.id)} className="p-2 text-[#E8320A] hover:bg-[#353535] rounded transition-colors" title="Eliminar">
                        <X size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
          <div className="bg-[#20201f] rounded-xl w-full max-w-md max-h-[85vh] flex flex-col">
            <div className="p-6 border-b border-[#353535]">
              <h3 className="text-xl font-semibold text-[#e5e2e1]">{editingExpense ? "Editar Gasto" : "Registrar Gasto"}</h3>
            </div>

            <form onSubmit={handleSubmit} className="flex flex-col flex-1 overflow-hidden">
              <div className="overflow-y-auto px-6 py-4 space-y-3 flex-1">
                {formError && <div className="rounded-lg border border-[#E8320A] bg-[#E8320A]/10 p-3 text-sm text-[#E8320A]">{formError}</div>}

                <div>
                  <label className="text-sm text-[#FF8C00] mb-1 block">Descripción <span className="text-[#E8320A]">*</span></label>
                  <input
                    type="text"
                    value={formData.descripcion}
                    onChange={(e) => setFormData({ ...formData, descripcion: e.target.value })}
                    className="w-full h-11 px-4 bg-[#131313] border border-[#353535] rounded-lg text-[#e5e2e1] focus:outline-none focus:border-[#FFD700]"
                    maxLength={150}
                    required
                  />
                </div>

                <div>
                  <label className="text-sm text-[#FF8C00] mb-1 block">Monto <span className="text-[#E8320A]">*</span></label>
                  <input
                    type="text"
                    value={formatPriceInput(formData.monto)}
                    onChange={(e) => setFormData({ ...formData, monto: parsePriceInput(e.target.value) })}
                    className="w-full h-11 px-4 bg-[#131313] border border-[#353535] rounded-lg text-[#e5e2e1] focus:outline-none focus:border-[#FFD700]"
                    required
                  />
                </div>

                <div>
                  <label className="text-sm text-[#FF8C00] mb-1 block">Tipo <span className="text-[#E8320A]">*</span></label>
                  {!showNewTypeInput ? (
                    <div className="space-y-2">
                      <select
                        value={formData.tipo}
                        onChange={(e) => setFormData({ ...formData, tipo: e.target.value })}
                        className="w-full h-11 px-4 bg-[#131313] border border-[#353535] rounded-lg text-[#e5e2e1] focus:outline-none focus:border-[#FFD700]"
                        required
                      >
                        {expenseTypes.map((type) => (
                          <option key={type} value={type}>
                            {type.charAt(0).toUpperCase() + type.slice(1)}
                          </option>
                        ))}
                      </select>
                      <button type="button" onClick={() => setShowNewTypeInput(true)} className="text-xs text-[#FFD700] hover:text-[#FFC200] flex items-center gap-1">
                        <Plus size={14} />
                        Nuevo tipo
                      </button>
                    </div>
                  ) : (
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={newType}
                        onChange={(e) => setNewType(e.target.value)}
                        placeholder="Nombre del tipo"
                        className="flex-1 h-11 px-4 bg-[#131313] border border-[#353535] rounded-lg text-[#e5e2e1] focus:outline-none focus:border-[#FFD700]"
                        onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), handleAddType())}
                        autoFocus
                      />
                      <button type="button" onClick={handleAddType} className="px-4 h-11 bg-[#FFD700] hover:bg-[#FFC200] text-[#1a0800] font-semibold rounded-lg transition-colors">
                        Agregar
                      </button>
                    </div>
                  )}
                </div>

                <div>
                  <label className="text-sm text-[#FF8C00] mb-1 block">Fecha</label>
                  <input
                    type="date"
                    value={formData.fecha}
                    onChange={(e) => setFormData({ ...formData, fecha: e.target.value })}
                    className="w-full h-11 px-4 bg-[#131313] border border-[#353535] rounded-lg text-[#e5e2e1] focus:outline-none focus:border-[#FFD700]"
                  />
                </div>
              </div>

              <div className="flex gap-3 p-6 border-t border-[#353535]">
                <button type="submit" disabled={saving} className="flex-1 h-11 bg-[#FFD700] hover:bg-[#FFC200] disabled:opacity-70 text-[#1a0800] font-semibold rounded-lg transition-colors">
                  {saving ? "GUARDANDO..." : "GUARDAR"}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsModalOpen(false);
                    setShowNewTypeInput(false);
                    setNewType("");
                  }}
                  disabled={saving}
                  className="flex-1 h-11 bg-[#666] hover:bg-[#777] disabled:opacity-70 text-white font-semibold rounded-lg transition-colors"
                >
                  CANCELAR
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
