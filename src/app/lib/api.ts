export const API_URL =
  (import.meta.env.VITE_API_URL as string | undefined)?.trim() || "http://localhost:5001/api";

/** Formatea un número como pesos colombianos: $25.000 */
export const formatMoney = (value: number): string =>
  "$" + Math.round(value).toLocaleString("es-CO", { maximumFractionDigits: 0 });

/** Formatea un número o string con puntos como separadores de miles (sin el signo $) */
export const formatPriceInput = (value: string | number): string => {
  if (value === undefined || value === null) return "";
  const numString = String(value).replace(/\D/g, ""); // conserva solo dígitos
  if (!numString) return "";
  // Agrega puntos como separadores de miles
  return numString.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
};

/** Remueve caracteres no numéricos para obtener el valor numérico crudo */
export const parsePriceInput = (value: string | number): number => {
  if (typeof value !== "string") return Number(value) || 0;
  const cleanString = value.replace(/\D/g, ""); // conserva solo dígitos
  return cleanString ? parseInt(cleanString, 10) : 0;
};


