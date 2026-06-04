import { useState, useEffect, useRef } from "react";
import { Search, Plus, Minus, X, CreditCard, Banknote, AlertCircle } from "lucide-react";
import { useInventory } from "../context/InventoryContext";
import { formatMoney, formatPriceInput, parsePriceInput } from "../lib/api";

interface CartItem {
  id: number;
  nombre: string;
  precio: number;
  quantity: number;
}

export default function PuntoVenta() {
  const { inventory, loading, error, getItemStock, processSale } = useInventory();
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("Todos");
  const [cart, setCart] = useState<CartItem[]>([]);
  const [paymentMethod, setPaymentMethod] = useState<"efectivo" | "tarjeta">("efectivo");
  const [paymentAmount, setPaymentAmount] = useState(0);
  const [isDelivery, setIsDelivery] = useState(false);
  const [deliveryCost, setDeliveryCost] = useState(0);
  const [lastAddedId, setLastAddedId] = useState<number | null>(null);
  const [stockError, setStockError] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [toast, setToast] = useState<{ type: "success" | "error"; title: string; body?: string } | null>(null);
  const cartEndRef = useRef<HTMLDivElement>(null);

  const activeInventory = inventory.filter((product) => product.activo === undefined || Boolean(product.activo));

  // Obtener categorías únicas de productos activos
  const categories = ["Todos", ...Array.from(new Set(activeInventory.map((p) => p.categoria)))];

  useEffect(() => {
    if (lastAddedId !== null) {
      cartEndRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
      const timer = setTimeout(() => setLastAddedId(null), 1000);
      return () => clearTimeout(timer);
    }
  }, [lastAddedId]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(t);
  }, [toast]);

  if (loading) {
    return (
      <div className="flex h-full items-center justify-center">
        <div className="text-[#e5e2e1]">Cargando productos...</div>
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

  const filteredProducts = activeInventory.filter((product) => {
    const matchesSearch = product.nombre.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === "Todos" || product.categoria === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const addToCart = (product: (typeof inventory)[0]) => {
    setStockError("");
    
    const currentStock = getItemStock(product.id);
    const cartQuantity = cart.find((item) => item.id === product.id)?.quantity ?? 0;
    
    if (currentStock <= cartQuantity) {
      setStockError(`Sin cantidad disponible para ${product.nombre}`);
      return;
    }

    const existingItem = cart.find((item) => item.id === product.id);
    if (existingItem) {
      setCart(
        cart.map((item) =>
          item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
        )
      );
    } else {
      setCart([...cart, { id: product.id, nombre: product.nombre, precio: product.precio, quantity: 1 }]);
    }
    setLastAddedId(product.id);
  };

  const updateQuantity = (id: number, newQuantity: number) => {
    if (newQuantity === 0) {
      removeFromCart(id);
    } else {
      const currentStock = getItemStock(id);
      
      if (newQuantity > currentStock) {
        setStockError(`Cantidad insuficiente. Disponible: ${currentStock}`);
        return;
      }
      
      setStockError("");
      setCart(cart.map((item) => (item.id === id ? { ...item, quantity: newQuantity } : item)));
    }
  };

  const removeFromCart = (id: number) => {
    setCart(cart.filter((item) => item.id !== id));
    setStockError("");
  };

  const subtotal = cart.reduce((sum, item) => sum + item.precio * item.quantity, 0);
  const deliveryFee = isDelivery ? deliveryCost : 0;
  const total = subtotal + deliveryFee;
  const change = paymentMethod === "efectivo" && paymentAmount > total ? paymentAmount - total : 0;

  const handleCheckout = async () => {
    if (cart.length === 0) {
      setToast({ type: "error", title: "Carrito vacío" });
      return;
    }

    if (paymentMethod === "efectivo" && paymentAmount < total) {
      setToast({ type: "error", title: "Monto de pago insuficiente", body: `Total: ${formatMoney(total)}` });
      return;
    }

    setIsProcessing(true);

    if (!Number.isFinite(total) || total <= 0) {
      setToast({ type: "error", title: "El total no es válido" });
      setIsProcessing(false);
      return;
    }


    const result = await processSale(
      cart.map((item) => ({
        id: item.id,
        quantity: item.quantity,
        price: item.precio,
        name: item.nombre,
      })),
      total,
      paymentMethod
    );

    setIsProcessing(false);

    if (!result.success) {
      setToast({ type: "error", title: "No se pudo completar la venta", body: result.message });
      return;
    }

    const deliveryMessage = isDelivery ? `\nDomicilio: ${formatMoney(deliveryCost)}` : '';
    alert(`✅ ¡Venta completada!\n\nTotal: ${formatMoney(total)}${deliveryMessage}\nCambio: ${formatMoney(change)}`);
    
    setCart([]);
    setPaymentAmount(0);
    setIsDelivery(false);
    setDeliveryCost(0);
    setLastAddedId(null);
    setStockError("");
  };

  const handleCancel = () => {
    if (cart.length > 0) {
      if (confirm("¿Estás seguro de cancelar la venta?")) {
        setCart([]);
        setPaymentAmount(0);
        setIsDelivery(false);
        setDeliveryCost(0);
        setLastAddedId(null);
        setStockError("");
      }
    }
  };

  return (
    <div className="flex h-full">
      {toast && (
        <div className="fixed top-4 right-4 z-50 max-w-sm rounded-lg border border-[#353535] bg-[#20201f] p-4 shadow-xl">
          <div className={`font-semibold ${toast.type === "success" ? "text-[#4caf50]" : "text-[#E8320A]"}`}>
            {toast.title}
          </div>
          {toast.body && <div className="mt-1 text-sm text-[#e5e2e1]">{toast.body}</div>}
        </div>
      )}

      {/* Products Section */}
      <div className="flex-1 p-6 overflow-auto">
        <h2 className="text-2xl font-semibold text-[#e5e2e1] mb-4">Punto de Venta</h2>

        {/* Search */}
        <div className="mb-4">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-[#FF8C00]" size={18} />
            <input
              type="text"
              placeholder="Buscar plato..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full h-11 pl-12 pr-4 bg-[#20201f] border border-[#353535] rounded-lg text-[#e5e2e1] placeholder:text-[#666] focus:outline-none focus:border-[#FFD700]"
            />
          </div>
        </div>

        {/* Categories */}
        <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
          {categories.map((category) => (
            <button
              key={category}
              onClick={() => setSelectedCategory(category)}
              className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${
                selectedCategory === category
                  ? "bg-[#FFD700] text-[#1a0800]"
                  : "bg-[#20201f] text-[#e5e2e1] hover:bg-[#2a2a2a]"
              }`}
            >
              {category}
            </button>
          ))}
        </div>

        {/* Products Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-5">
          {filteredProducts.map((product) => {
            const stock = getItemStock(product.id);
            const isOutOfStock = stock <= 0;
            const cartQuantity = cart.find((item) => item.id === product.id)?.quantity ?? 0;
            
            return (
              <div
                key={product.id}
                className={`bg-[#20201f] rounded-xl overflow-hidden transition-all flex flex-col min-h-[280px] group ${
                  isOutOfStock ? 'opacity-50' : 'hover:shadow-[0_0_20px_rgba(255,179,177,0.2)]'
                }`}
              >
                <div className="h-44 md:h-48 bg-[#161616] relative overflow-hidden">
                  {product.imagen ? (
                    <img
                      src={product.imagen}
                      alt={product.nombre}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  ) : (
                    <div className="h-full w-full flex items-center justify-center bg-[#1e1e1e]">
                      <span className="text-5xl">🍽️</span>
                    </div>
                  )}
                  <div className="absolute left-3 top-3 z-10 rounded bg-black/70 px-2 py-1 text-xs font-medium text-[#FFD700]">
                    {product.categoria}
                  </div>
                  <div className="absolute right-3 top-3 z-10 rounded bg-black/70 px-2 py-1 text-xs text-[#e5e2e1]">
                    Cantidad: <span className={stock <= product.minimo_stock ? 'font-semibold text-[#E8320A]' : 'font-semibold text-[#4caf50]'}>{stock}</span>
                  </div>
                  {cartQuantity > 0 && (
                    <div className="absolute bottom-3 right-3 z-10 rounded bg-[#FFD700] px-2 py-1 text-xs font-semibold text-[#1a0800]">
                      En carrito: {cartQuantity}
                    </div>
                  )}
                  {isOutOfStock && (
                    <div className="absolute inset-0 z-10 bg-black/50 flex items-center justify-center">
                      <span className="text-white text-sm font-bold">AGOTADO</span>
                    </div>
                  )}
                </div>
                <div className="p-4 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <h4 className="truncate text-lg font-semibold leading-snug text-[#e5e2e1]">{product.nombre}</h4>
                    <span className="text-2xl font-bold text-[#FFD700]" style={{ fontFamily: 'JetBrains Mono, monospace' }}>{formatMoney(product.precio)}</span>
                  </div>
                  <button
                    onClick={() => addToCart(product)}
                    disabled={isOutOfStock || cartQuantity >= stock}
                    className={`h-11 w-11 rounded-lg flex items-center justify-center transition-colors ${
                      isOutOfStock || cartQuantity >= stock
                        ? 'bg-[#666] cursor-not-allowed'
                        : 'bg-[#FFD700] hover:bg-[#FFC200] text-[#1a0800]'
                    }`}
                  >
                    <Plus size={22} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Cart Section */}
      <div className="w-80 bg-[#20201f] border-l border-[#353535] flex flex-col">
        <div className="p-4 border-b border-[#353535]">
          <h3 className="font-semibold text-[#e5e2e1]">CARRITO DE COMPRA</h3>
        </div>

        {/* Stock Error */}
        {stockError && (
          <div className="mx-4 mt-3 p-3 bg-[#E8320A]/20 border border-[#E8320A] rounded-lg flex gap-2 text-[#E8320A] text-sm">
            <AlertCircle size={16} className="flex-shrink-0 mt-0.5" />
            <span>{stockError}</span>
          </div>
        )}

        {/* Cart Items */}
        <div className="flex-1 overflow-auto p-4">
          {cart.length === 0 ? (
            <p className="text-[#FF8C00] text-sm text-center mt-8">Carrito vacío</p>
          ) : (
            <div className="space-y-3">
              {cart.map((item) => (
                <div
                  key={item.id}
                  className={`bg-[#131313] rounded-lg p-3 transition-all duration-500 ${
                    lastAddedId === item.id
                      ? 'ring-2 ring-[#FFD700] shadow-[0_0_20px_rgba(255,179,177,0.4)] scale-105'
                      : ''
                  }`}
                >
                  <div className="flex justify-between items-start mb-2">
                    <div className="flex-1">
                      <p className="font-semibold text-sm text-[#e5e2e1]">{item.nombre}</p>
                      <div className="flex items-center gap-2 mt-2">
                        <button
                          onClick={() => updateQuantity(item.id, item.quantity - 1)}
                          className="w-6 h-6 bg-[#353535] hover:bg-[#4a4a4a] rounded flex items-center justify-center text-[#e5e2e1]"
                        >
                          <Minus size={14} />
                        </button>
                        <span className="text-sm text-[#e5e2e1] font-mono w-8 text-center">{item.quantity}</span>
                        <button
                          onClick={() => updateQuantity(item.id, item.quantity + 1)}
                          className="w-6 h-6 bg-[#353535] hover:bg-[#4a4a4a] rounded flex items-center justify-center text-[#e5e2e1]"
                        >
                          <Plus size={14} />
                        </button>
                      </div>
                    </div>
                    <div className="text-right">
                      <button
                        onClick={() => removeFromCart(item.id)}
                        className="text-[#E8320A] hover:text-[#FFC200] mb-2"
                      >
                        <X size={16} />
                      </button>
                      <p className="text-sm text-[#FFD700] font-mono">
                        {formatMoney(item.precio * item.quantity)}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
              <div ref={cartEndRef} />
            </div>
          )}
        </div>

        {/* Summary and Payment */}
        <div className="p-4 border-t border-[#353535] space-y-3">
          <div className="space-y-2 text-sm">
            <div className="flex justify-between text-[#e5e2e1]">
              <span>SUBTOTAL:</span>
              <span className="font-mono">{formatMoney(subtotal)}</span>
            </div>

            {/* Delivery Option */}
            <div className="pt-2 border-t border-[#353535]">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isDelivery}
                  onChange={(e) => setIsDelivery(e.target.checked)}
                  className="w-4 h-4 accent-[#FFD700] cursor-pointer"
                />
                <span className="text-[#e5e2e1]">¿Es domicilio?</span>
              </label>
            </div>

            {isDelivery && (
              <div>
                <label className="text-xs text-[#FF8C00] mb-1 block">Costo domicilio:</label>
                <input
                  type="text"
                  value={formatPriceInput(deliveryCost)}
                  onChange={(e) => setDeliveryCost(parsePriceInput(e.target.value))}
                  placeholder="$0"
                  className="w-full h-9 px-3 bg-[#131313] border border-[#353535] rounded-lg text-[#e5e2e1] font-mono text-sm focus:outline-none focus:border-[#FFD700]"
                />
              </div>
            )}

            {isDelivery && deliveryCost > 0 && (
              <div className="flex justify-between text-[#e5e2e1]">
                <span>DOMICILIO:</span>
                <span className="font-mono">{formatMoney(deliveryCost)}</span>
              </div>
            )}

            <div className="h-px bg-[#353535]"></div>
            <div className="flex justify-between text-xl font-bold text-[#FFD700]">
              <span>TOTAL:</span>
              <span className="font-mono">{formatMoney(total)}</span>
            </div>
          </div>

          {paymentMethod === "efectivo" && (
            <div>
              <label className="text-xs text-[#FF8C00] mb-1 block">Pago:</label>
              <input
                type="text"
                value={formatPriceInput(paymentAmount)}
                onChange={(e) => setPaymentAmount(parsePriceInput(e.target.value))}
                placeholder="$0"
                className="w-full h-11 px-4 bg-[#131313] border border-[#353535] rounded-lg text-[#e5e2e1] font-mono focus:outline-none focus:border-[#FFD700]"
              />
            </div>
          )}

          <div className="flex gap-2">
            <button
              onClick={() => setPaymentMethod("efectivo")}
              className={`flex-1 py-2 rounded-lg text-sm font-medium transition-colors ${
                paymentMethod === "efectivo"
                  ? "bg-[#FFD700] text-[#1a0800]"
                  : "bg-[#353535] text-[#e5e2e1] hover:bg-[#4a4a4a]"
              }`}
            >
              <Banknote size={16} className="inline mr-1" />
              Efectivo
            </button>
            <button
              onClick={() => setPaymentMethod("tarjeta")}
              className={`flex-1 py-2 rounded-lg text-sm font-medium transition-colors ${
                paymentMethod === "tarjeta"
                  ? "bg-[#FFD700] text-[#1a0800]"
                  : "bg-[#353535] text-[#e5e2e1] hover:bg-[#4a4a4a]"
              }`}
            >
              <CreditCard size={16} className="inline mr-1" />
              Tarjeta
            </button>
          </div>

          {paymentMethod === "efectivo" && (
            <div className="p-3 bg-[#131313] border border-[#353535] rounded-lg flex justify-between items-center text-sm text-[#e5e2e1] mt-2">
              <span className="font-semibold text-[#FF8C00]">CAMBIO / VUELTOS:</span>
              <span className="font-mono text-xl font-bold text-[#4caf50]">{formatMoney(change)}</span>
            </div>
          )}

          <button
            onClick={handleCheckout}
            disabled={isProcessing}
            className="w-full h-11 bg-[#4caf50] hover:bg-[#45a049] disabled:bg-[#999] text-white font-semibold rounded-lg transition-colors disabled:cursor-not-allowed"
          >
            {isProcessing ? "Procesando..." : "COBRAR"}
          </button>
          <button
            onClick={handleCancel}
            disabled={isProcessing}
            className="w-full h-11 bg-[#666] hover:bg-[#777] disabled:bg-[#999] text-white font-semibold rounded-lg transition-colors disabled:cursor-not-allowed"
          >
            CANCELAR
          </button>
        </div>
      </div>
    </div>
  );
}
