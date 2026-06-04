import { useMemo, useRef, useState } from "react";
import { Search, Plus, Edit2, Ban, Trash2, CheckCircle, XCircle, Circle, Upload, X } from "lucide-react";
import { API_URL, formatMoney, formatPriceInput, parsePriceInput } from "../lib/api";
import { InventoryItem, useInventory } from "../context/InventoryContext";

interface ProductForm {
  nombre: string;
  categoria: string;
  precio: number;
  descripcion: string;
  imagen: string;
  stock: number;
  minimo_stock: number;
  activo: boolean;
}

const defaultForm: ProductForm = {
  nombre: "",
  categoria: "Burritos",
  precio: 0,
  descripcion: "",
  imagen: "",
  stock: 0,
  minimo_stock: 5,
  activo: true,
};

const isActive = (item: InventoryItem) => item.activo === undefined || Boolean(item.activo);
const money = formatMoney;
const MAX_PRODUCT_IMAGE_SIZE = 1200;
const PRODUCT_IMAGE_QUALITY = 0.92;

const readImageFile = (file: File) =>
  new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(new Error("No se pudo leer la imagen"));
    reader.readAsDataURL(file);
  });

const loadImage = (src: string) =>
  new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("No se pudo cargar la imagen"));
    image.src = src;
  });

const optimizeProductImage = async (file: File) => {
  const dataUrl = await readImageFile(file);

  if (file.type === "image/svg+xml" || file.type === "image/gif") {
    return dataUrl;
  }

  const image = await loadImage(dataUrl);
  const width = image.naturalWidth || image.width;
  const height = image.naturalHeight || image.height;

  // Proporción ideal para las tarjetas de comida (4:3)
  const targetAspect = 4 / 3;
  let sourceX = 0;
  let sourceY = 0;
  let sourceWidth = width;
  let sourceHeight = height;

  const currentAspect = width / height;
  if (currentAspect > targetAspect) {
    // La imagen es más ancha: recortamos los laterales
    sourceWidth = height * targetAspect;
    sourceX = (width - sourceWidth) / 2;
  } else {
    // La imagen es más alta: recortamos arriba y abajo (centrado)
    sourceHeight = width / targetAspect;
    sourceY = (height - sourceHeight) / 2;
  }

  // Redimensionamos si el área recortada excede el tamaño máximo permitido
  const scale = Math.min(1, MAX_PRODUCT_IMAGE_SIZE / Math.max(sourceWidth, sourceHeight));
  const targetWidth = Math.max(1, Math.round(sourceWidth * scale));
  const targetHeight = Math.max(1, Math.round(sourceHeight * scale));

  const canvas = document.createElement("canvas");
  canvas.width = targetWidth;
  canvas.height = targetHeight;

  const context = canvas.getContext("2d");
  if (!context) return dataUrl;

  context.imageSmoothingEnabled = true;
  context.imageSmoothingQuality = "high";
  
  // Dibujamos únicamente el área recortada y centrada
  context.drawImage(
    image,
    sourceX,
    sourceY,
    sourceWidth,
    sourceHeight,
    0,
    0,
    targetWidth,
    targetHeight
  );

  const outputType = file.type === "image/png" || file.type === "image/webp" ? file.type : "image/jpeg";
  return canvas.toDataURL(outputType, PRODUCT_IMAGE_QUALITY);
};

export default function MenuManagement() {
  const { inventory, loading, error, refreshInventory } = useInventory();
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("Todas");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<InventoryItem | null>(null);
  const [formData, setFormData] = useState<ProductForm>(defaultForm);
  const [newCategory, setNewCategory] = useState("");
  const [showNewCategoryInput, setShowNewCategoryInput] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const categories = useMemo(() => {
    const values = Array.from(new Set(inventory.map((item) => item.categoria).filter(Boolean)));
    return ["Todas", ...values];
  }, [inventory]);

  const filteredItems = inventory.filter((item) => {
    const matchesSearch = item.nombre.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === "Todas" || item.categoria === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const resetFormState = () => {
    setFormError("");
    setShowNewCategoryInput(false);
    setNewCategory("");
  };

  const openAddModal = () => {
    setEditingItem(null);
    setFormData({
      ...defaultForm,
      categoria: categories.find((category) => category !== "Todas") || "Burritos",
    });
    resetFormState();
    setIsModalOpen(true);
  };

  const openEditModal = (item: InventoryItem) => {
    setEditingItem(item);
    setFormData({
      nombre: item.nombre,
      categoria: item.categoria,
      precio: Number(item.precio),
      descripcion: item.descripcion || "",
      imagen: item.imagen || "",
      stock: Number(item.stock),
      minimo_stock: Number(item.minimo_stock),
      activo: isActive(item),
    });
    resetFormState();
    setIsModalOpen(true);
  };

  const handleFileUpload = async (file: File) => {
    if (!file.type.startsWith("image/")) {
      setFormError("Selecciona un archivo de imagen válido");
      return;
    }

    try {
      setFormError("");
      const optimizedImage = await optimizeProductImage(file);
      setFormData((current) => ({ ...current, imagen: optimizedImage }));
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "No se pudo procesar la imagen");
    }
  };

  const handleAddCategory = () => {
    const category = newCategory.trim();
    if (!category) return;

    setFormData((current) => ({ ...current, categoria: category }));
    setNewCategory("");
    setShowNewCategoryInput(false);
  };

  const saveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");

    if (!formData.nombre.trim() || !formData.categoria.trim() || formData.precio <= 0) {
      setFormError("Completa nombre, categoría y precio");
      return;
    }

    setSaving(true);

    try {
      const response = await fetch(`${API_URL}/productos${editingItem ? `/${editingItem.id}` : ""}`, {
        method: editingItem ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (!response.ok) {
        const errorBody = await response.json().catch(() => null);
        throw new Error(errorBody?.error || "No se pudo guardar el producto");
      }

      await refreshInventory();
      setIsModalOpen(false);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "No se pudo guardar el producto");
    } finally {
      setSaving(false);
    }
  };

  const toggleStatus = async (item: InventoryItem) => {
    const response = await fetch(`${API_URL}/productos/${item.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...item,
        activo: !isActive(item),
      }),
    });

    if (response.ok) {
      await refreshInventory();
    }
  };

  const deleteItem = async (item: InventoryItem) => {
    if (!confirm(`¿Desactivar ${item.nombre}?`)) return;

    const response = await fetch(`${API_URL}/productos/${item.id}`, { method: "DELETE" });
    if (response.ok) {
      await refreshInventory();
    }
  };

  const getStatusBadge = (item: InventoryItem) => {
    if (!isActive(item)) {
      return (
        <span className="inline-flex items-center gap-1 px-3 py-1 bg-[#E8320A] text-white text-xs rounded-full">
          <XCircle size={12} />
          Inactivo
        </span>
      );
    }

    if (Number(item.stock) <= 0) {
      return (
        <span className="inline-flex items-center gap-1 px-3 py-1 bg-[#999] text-white text-xs rounded-full">
          <Circle size={12} />
          Agotado
        </span>
      );
    }

    return (
      <span className="inline-flex items-center gap-1 px-3 py-1 bg-[#4caf50] text-white text-xs rounded-full">
        <CheckCircle size={12} />
        Disponible
      </span>
    );
  };

  if (loading) {
    return (
      <div className="flex h-full items-center justify-center">
        <div className="text-[#e5e2e1]">Cargando menú...</div>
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
        <h2 className="text-2xl font-semibold text-[#e5e2e1]">Gestión de Menú</h2>
        <button onClick={openAddModal} className="bg-[#FFD700] hover:bg-[#FFC200] text-[#1a0800] font-semibold py-2 px-4 rounded-lg transition-colors flex items-center gap-2">
          <Plus size={18} />
          Agregar Plato
        </button>
      </div>

      <div className="flex gap-4 mb-6">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-[#FF8C00]" size={18} />
          <input
            type="text"
            placeholder="Buscar plato..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full h-11 pl-12 pr-4 bg-[#20201f] border border-[#353535] rounded-lg text-[#e5e2e1] placeholder:text-[#666] focus:outline-none focus:border-[#FFD700]"
          />
        </div>
        <select
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value)}
          className="h-11 px-4 bg-[#20201f] border border-[#353535] rounded-lg text-[#e5e2e1] focus:outline-none focus:border-[#FFD700]"
        >
          {categories.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>
      </div>

      <div className="bg-[#20201f] rounded-xl overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="bg-[#2a2a2a] text-sm text-[#FF8C00]">
              <th className="px-4 py-3 text-center w-16">ID</th>
              <th className="px-4 py-3 text-center w-16">Foto</th>
              <th className="px-4 py-3 text-left">Nombre</th>
              <th className="px-4 py-3 text-left">Categoría</th>
              <th className="px-4 py-3 text-right">Precio</th>
              <th className="px-4 py-3 text-center">Cantidad</th>
              <th className="px-4 py-3 text-center">Estado</th>
              <th className="px-4 py-3 text-center w-40">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {filteredItems.map((item) => (
              <tr key={item.id} className="border-b border-[#353535] hover:bg-[#2a2a2a] transition-colors">
                <td className="px-4 py-4 text-center text-[#e5e2e1] font-mono font-bold">{item.id}</td>
                <td className="px-4 py-4 text-center">
                  {item.imagen ? (
                    <div className="w-16 h-16 mx-auto rounded overflow-hidden bg-[#2a2a2a]">
                      <img src={item.imagen} alt={item.nombre} className="w-full h-full object-cover" />
                    </div>
                  ) : (
                    <span className="text-3xl">🍽️</span>
                  )}
                </td>
                <td className="px-4 py-4 text-[#e5e2e1]">{item.nombre}</td>
                <td className="px-4 py-4 text-[#e5e2e1]">{item.categoria}</td>
                <td className="px-4 py-4 text-right text-[#FFD700] font-mono">{money(item.precio)}</td>
                <td className="px-4 py-4 text-center text-[#e5e2e1]">{item.stock}</td>
                <td className="px-4 py-4 text-center">{getStatusBadge(item)}</td>
                <td className="px-4 py-4">
                  <div className="flex items-center justify-center gap-2">
                    <button onClick={() => openEditModal(item)} className="p-2 text-[#FFD700] hover:bg-[#353535] rounded transition-colors" title="Editar">
                      <Edit2 size={16} />
                    </button>
                    <button onClick={() => toggleStatus(item)} className="p-2 text-[#FFD700] hover:bg-[#353535] rounded transition-colors" title={isActive(item) ? "Desactivar" : "Activar"}>
                      <Ban size={16} />
                    </button>
                    <button onClick={() => deleteItem(item)} className="p-2 text-[#E8320A] hover:bg-[#353535] rounded transition-colors" title="Desactivar">
                      <Trash2 size={16} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
          <div className="bg-[#20201f] rounded-xl w-full max-w-lg max-h-[90vh] flex flex-col">
            <div className="p-6 border-b border-[#353535]">
              <h3 className="text-xl font-semibold text-[#e5e2e1]">{editingItem ? "Editar Plato" : "Agregar Plato"}</h3>
            </div>

            <form onSubmit={saveProduct} className="flex flex-col flex-1 overflow-hidden">
              <div className="overflow-y-auto px-6 py-4 space-y-3 flex-1">
                {formError && <div className="rounded-lg border border-[#E8320A] bg-[#E8320A]/10 p-3 text-sm text-[#E8320A]">{formError}</div>}

                <div>
                  <label className="text-sm text-[#FF8C00] mb-1 block">Nombre <span className="text-[#E8320A]">*</span></label>
                  <input
                    type="text"
                    value={formData.nombre}
                    onChange={(e) => setFormData({ ...formData, nombre: e.target.value })}
                    className="w-full h-11 px-4 bg-[#131313] border border-[#353535] rounded-lg text-[#e5e2e1] focus:outline-none focus:border-[#FFD700]"
                    maxLength={100}
                    required
                  />
                </div>

                <div>
                  <label className="text-sm text-[#FF8C00] mb-1 block">Foto</label>
                  <div className="flex items-center gap-3">
                    <div className="w-24 h-24 bg-[#131313] border border-[#353535] rounded-lg flex items-center justify-center overflow-hidden flex-shrink-0">
                      {formData.imagen ? (
                        <img src={formData.imagen} alt="Preview" className="w-full h-full object-cover" />
                      ) : (
                        <span className="text-3xl">🍽️</span>
                      )}
                    </div>
                    <button type="button" onClick={() => fileInputRef.current?.click()} className="flex-1 h-11 px-3 bg-[#131313] border border-[#353535] hover:border-[#FFD700] rounded-lg transition-colors flex items-center justify-center gap-2 text-sm text-[#e5e2e1]">
                      <Upload size={16} />
                      Cargar
                    </button>
                    <input ref={fileInputRef} type="file" accept="image/*" onChange={(e) => e.target.files?.[0] && handleFileUpload(e.target.files[0])} className="hidden" />
                    {formData.imagen && (
                      <button type="button" onClick={() => setFormData({ ...formData, imagen: "" })} className="p-2 text-[#E8320A] hover:bg-[#353535] rounded transition-colors" title="Limpiar">
                        <X size={18} />
                      </button>
                    )}
                  </div>
                </div>

                <div>
                  <label className="text-sm text-[#FF8C00] mb-1 block">Categoría <span className="text-[#E8320A]">*</span></label>
                  {!showNewCategoryInput ? (
                    <div className="space-y-2">
                      <select
                        value={formData.categoria}
                        onChange={(e) => setFormData({ ...formData, categoria: e.target.value })}
                        className="w-full h-11 px-4 bg-[#131313] border border-[#353535] rounded-lg text-[#e5e2e1] focus:outline-none focus:border-[#FFD700]"
                        required
                      >
                        {categories.filter((category) => category !== "Todas").map((cat) => (
                          <option key={cat} value={cat}>
                            {cat}
                          </option>
                        ))}
                      </select>
                      <button type="button" onClick={() => setShowNewCategoryInput(true)} className="text-xs text-[#FFD700] hover:text-[#FFC200] flex items-center gap-1">
                        <Plus size={14} />
                        Nueva categoría
                      </button>
                    </div>
                  ) : (
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={newCategory}
                        onChange={(e) => setNewCategory(e.target.value)}
                        onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), handleAddCategory())}
                        placeholder="Nombre de la categoría"
                        className="flex-1 h-11 px-4 bg-[#131313] border border-[#353535] rounded-lg text-[#e5e2e1] focus:outline-none focus:border-[#FFD700]"
                        autoFocus
                      />
                      <button type="button" onClick={handleAddCategory} className="px-4 h-11 bg-[#FFD700] hover:bg-[#FFC200] text-[#1a0800] font-semibold rounded-lg transition-colors">
                        Agregar
                      </button>
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="text-sm text-[#FF8C00] mb-1 block">Precio</label>
                    <input type="text" value={formatPriceInput(formData.precio)} onChange={(e) => setFormData({ ...formData, precio: parsePriceInput(e.target.value) })} className="w-full h-11 px-3 bg-[#131313] border border-[#353535] rounded-lg text-[#e5e2e1] focus:outline-none focus:border-[#FFD700]" required />
                  </div>
                  <div>
                    <label className="text-sm text-[#FF8C00] mb-1 block">Cantidad</label>
                    <input type="number" value={formData.stock} onChange={(e) => setFormData({ ...formData, stock: Math.max(0, Number(e.target.value)) })} className="w-full h-11 px-3 bg-[#131313] border border-[#353535] rounded-lg text-[#e5e2e1] focus:outline-none focus:border-[#FFD700]" min={0} />
                  </div>
                  <div>
                    <label className="text-sm text-[#FF8C00] mb-1 block">Cantidad Mínima</label>
                    <input type="number" value={formData.minimo_stock} onChange={(e) => setFormData({ ...formData, minimo_stock: Math.max(0, Number(e.target.value)) })} className="w-full h-11 px-3 bg-[#131313] border border-[#353535] rounded-lg text-[#e5e2e1] focus:outline-none focus:border-[#FFD700]" min={0} />
                  </div>
                </div>

                <div>
                  <label className="text-sm text-[#FF8C00] mb-1 block">Descripción</label>
                  <textarea
                    value={formData.descripcion}
                    onChange={(e) => setFormData({ ...formData, descripcion: e.target.value })}
                    className="w-full h-20 px-4 py-2 bg-[#131313] border border-[#353535] rounded-lg text-[#e5e2e1] focus:outline-none focus:border-[#FFD700] resize-none"
                    maxLength={300}
                  />
                </div>

                <label className="flex items-center gap-2 text-sm text-[#e5e2e1]">
                  <input type="checkbox" checked={formData.activo} onChange={(e) => setFormData({ ...formData, activo: e.target.checked })} className="w-4 h-4 accent-[#FFD700]" />
                  Activo para vender
                </label>
              </div>

              <div className="flex gap-3 p-6 border-t border-[#353535]">
                <button type="submit" disabled={saving} className="flex-1 h-11 bg-[#FFD700] hover:bg-[#FFC200] disabled:opacity-70 text-[#1a0800] font-semibold rounded-lg transition-colors">
                  {saving ? "GUARDANDO..." : "GUARDAR"}
                </button>
                <button type="button" onClick={() => setIsModalOpen(false)} disabled={saving} className="flex-1 h-11 bg-[#666] hover:bg-[#777] disabled:opacity-70 text-white font-semibold rounded-lg transition-colors">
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
