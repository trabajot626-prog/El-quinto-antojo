import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { API_URL } from "../lib/api";

export interface InventoryItem {
  id: number;
  nombre: string;
  categoria: string;
  stock: number;
  minimo_stock: number;
  precio: number;
  descripcion?: string;
  imagen?: string | null;
  activo?: boolean | number;
}

interface InventoryContextType {
  inventory: InventoryItem[];
  loading: boolean;
  error: string | null;
  decreaseStock: (id: number, quantity: number) => Promise<boolean>;
  updateStock: (id: number, quantity: number) => Promise<void>;
  getItemStock: (id: number) => number;
  refreshInventory: () => Promise<void>;
  processSale: (items: Array<{ id: number; quantity: number; price: number; name: string }>, total: number, metodoPago: string) => Promise<{ success: true } | { success: false; message: string }>;
}

const InventoryContext = createContext<InventoryContextType | undefined>(undefined);

export const InventoryProvider = ({ children }: { children: ReactNode }) => {
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Cargar productos al montar
  useEffect(() => {
    refreshInventory();
  }, []);

  const refreshInventory = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await fetch(`${API_URL}/productos`);
      
      if (!response.ok) {
        throw new Error("Error al cargar productos");
      }
      
      const data = await response.json();
      setInventory(data);
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : "Error desconocido";
      setError(errorMsg);
      console.error("Error al cargar inventario:", errorMsg);
    } finally {
      setLoading(false);
    }
  };

  const decreaseStock = async (id: number, quantity: number): Promise<boolean> => {
    try {
      const response = await fetch(`${API_URL}/productos/${id}/stock`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ cantidad: quantity }),
      });

      if (!response.ok) {
        const error = await response.json();
        console.error("Error al descontar stock:", error);
        return false;
      }

      // Actualizar estado local
      const result = await response.json();
      setInventory((prev) =>
        prev.map((item) =>
          item.id === id ? { ...item, stock: result.nuevoStock } : item
        )
      );

      return true;
    } catch (err) {
      console.error("Error al descontar stock:", err);
      return false;
    }
  };

  const updateStock = async (id: number, quantity: number) => {
    try {
      const response = await fetch(`${API_URL}/productos/${id}/stock/absolute`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ stock: quantity }),
      });

      if (!response.ok) {
        throw new Error("Error al actualizar stock");
      }

      const result = await response.json();
      setInventory((prev) =>
        prev.map((item) =>
          item.id === id ? { ...item, stock: result.nuevoStock } : item
        )
      );
    } catch (err) {
      console.error("Error al actualizar stock:", err);
    }
  };

  const getItemStock = (id: number): number => {
    const item = inventory.find((i) => i.id === id);
    return item?.stock ?? 0;
  };

  const processSale = async (
    items: Array<{ id: number; quantity: number; price: number; name: string }>,
    total: number,
    metodoPago: string
  ): Promise<{ success: true } | { success: false; message: string }> => {
    try {
      const response = await fetch(`${API_URL}/ventas`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: items.map((item) => ({
            id: item.id,
            quantity: item.quantity,
            price: item.price,
          })),
          total,
          metodo_pago: metodoPago,
        }),
      });

      if (!response.ok) {
        let errorBody: any = null;
        try {
          errorBody = await response.json();
        } catch {
          // ignore
        }

        const message =
          errorBody?.error ||
          errorBody?.message ||
          `Error al procesar venta (HTTP ${response.status})`;

        console.error("Error al procesar venta:", errorBody);
        return { success: false, message };
      }

      // Recargar inventario tras venta exitosa
      await refreshInventory();
      return { success: true };
    } catch (err) {
      const message = err instanceof Error ? err.message : "Error al procesar venta";
      console.error("Error al procesar venta:", err);
      return { success: false, message };
    }
  };

  return (
    <InventoryContext.Provider
      value={{
        inventory,
        loading,
        error,
        decreaseStock,
        updateStock,
        getItemStock,
        refreshInventory,
        processSale,
      }}
    >
      {children}
    </InventoryContext.Provider>
  );
};

export const useInventory = () => {
  const context = useContext(InventoryContext);
  if (context === undefined) {
    throw new Error("useInventory debe usarse dentro de InventoryProvider");
  }
  return context;
};
