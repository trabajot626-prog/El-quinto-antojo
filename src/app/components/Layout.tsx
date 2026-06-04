import { Outlet, Link, useLocation, useNavigate } from "react-router";
import { LayoutDashboard, ShoppingCart, BookOpen, Package, DollarSign, History, LogOut } from "lucide-react";
import logoImg from "../../imports/image-1.png";

export default function Layout() {
  const location = useLocation();
  const navigate = useNavigate();
  const session = (() => {
    try {
      return JSON.parse(localStorage.getItem("el_quinto_antojo_session") || "{}");
    } catch {
      return {};
    }
  })();
  const username = session.user?.username || "admin";

  const menuItems = [
    { path: "/app", icon: LayoutDashboard, label: "Panel" },
    { path: "/app/venta", icon: ShoppingCart, label: "Venta" },
    { path: "/app/menu", icon: BookOpen, label: "Menú" },
    { path: "/app/inventario", icon: Package, label: "Inventario" },
    { path: "/app/gastos", icon: DollarSign, label: "Gastos" },
    { path: "/app/historial", icon: History, label: "Historial" },
  ];

  const handleLogout = () => {
    localStorage.removeItem("el_quinto_antojo_session");
    navigate("/");
  };

  const getCurrentTime = () => {
    const now = new Date();
    return `Hoy ${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
  };

  return (
    <div className="flex h-screen bg-[#0a0a0a]">
      {/* Sidebar */}
      <div className="w-60 bg-[#0a0a0a] border-r border-[#2a2a2a] flex flex-col">
        {/* Logo */}
        <div className="p-4 border-b border-[#2a2a2a] flex justify-center">
          <img src={logoImg} alt="El Quinto Antojo" className="w-32 h-32 object-cover rounded-full border border-[#2a2a2a]" />
        </div>

        {/* Menu Items */}
        <nav className="flex-1 py-4">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;

            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center gap-3 px-6 py-3 transition-colors ${
                  isActive
                    ? "bg-[#1a1a1a] border-l-4 border-[#FFD700] text-[#FFD700]"
                    : "text-gray-300 hover:bg-[#1a1a1a]/50 hover:text-white"
                }`}
              >
                <Icon size={20} />
                <span className="text-base">{item.label}</span>
              </Link>
            );
          })}

          <div className="h-px bg-[#2a2a2a] mx-4 my-2" />

          <button
            onClick={handleLogout}
            className="flex items-center gap-3 px-6 py-3 text-gray-300 hover:bg-[#1a1a1a]/50 hover:text-white transition-colors w-full text-left"
          >
            <LogOut size={20} />
            <span className="text-base">Cerrar Sesión</span>
          </button>
        </nav>

        {/* User Section */}
        <div className="p-4 border-t border-[#2a2a2a]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#FFD700] to-[#FF8C00] flex items-center justify-center text-black font-bold">
              AD
            </div>
            <div>
              <p className="text-sm font-semibold text-white">{username}</p>
              <p className="text-xs text-gray-400">{getCurrentTime()}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-auto relative">
        {/* Marca de agua de fondo para todas las pantallas */}
        <div
          className="absolute inset-0 pointer-events-none opacity-[0.06] bg-center bg-no-repeat bg-cover z-0"
          style={{
            backgroundImage: `url(${logoImg})`,
          }}
        />
        <div className="relative z-10 min-h-full">
          <Outlet />
        </div>
      </div>
    </div>
  );
}
