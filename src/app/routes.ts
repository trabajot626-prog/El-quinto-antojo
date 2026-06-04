import { createBrowserRouter } from "react-router";
import Login from "./components/Login";
import Dashboard from "./components/Dashboard";
import PuntoVenta from "./components/PuntoVenta";
import MenuManagement from "./components/MenuManagement";
import Inventory from "./components/Inventory";
import Expenses from "./components/Expenses";
import SalesHistory from "./components/SalesHistory";
import Layout from "./components/Layout";
import ProtectedRoute from "./components/ProtectedRoute";

export const router = createBrowserRouter([
  {
    path: "/",
    Component: Login,
  },
  {
    path: "/app",
    Component: ProtectedRoute,
    children: [
      {
        Component: Layout,
        children: [
          {
            index: true,
            Component: Dashboard,
          },
          {
            path: "venta",
            Component: PuntoVenta,
          },
          {
            path: "menu",
            Component: MenuManagement,
          },
          {
            path: "inventario",
            Component: Inventory,
          },
          {
            path: "gastos",
            Component: Expenses,
          },
          {
            path: "historial",
            Component: SalesHistory,
          },
        ],
      },
    ],
  },
]);
