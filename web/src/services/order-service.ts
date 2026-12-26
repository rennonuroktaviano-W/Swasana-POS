import { apiRequest } from "@/services/api-client";
import type {
  Order,
  OrderLineInput,
  OrderStatus,
  OrderType,
  PaymentInput,
  TablePayment,
} from "@/types/order";

type PosOrderInput = {
  id: string;
  type: OrderType;
  customer: string;
  items: OrderLineInput[];
  discount: number;
  payment: PaymentInput;
};

type TableOrderInput = {
  id: string;
  table: number;
  key: string;
  customer: string;
  payWith: TablePayment;
  items: OrderLineInput[];
};

export const orderService = {
  login: (pin: string) =>
    apiRequest("/api/pos/login", { method: "POST", body: { pin } }),
  logout: () => apiRequest("/api/pos/login", { method: "DELETE" }),
  list: (day = "") => apiRequest<Order[]>(`/api/pos/orders?day=${day}`),
  createFromPos: (body: PosOrderInput) =>
    apiRequest<Order>("/api/pos/orders", { method: "POST", body }),
  setStatus: (id: string, status: OrderStatus) =>
    apiRequest<Order>(`/api/pos/orders/${id}`, {
      method: "PATCH",
      body: { status },
    }),
  pay: (id: string, payment: PaymentInput) =>
    apiRequest<Order>(`/api/pos/orders/${id}`, {
      method: "PATCH",
      body: { payment },
    }),
  createFromTable: (body: TableOrderInput) =>
    apiRequest<Order>("/api/meja/orders", { method: "POST", body }),
  track: (id: string) => apiRequest<Order>(`/api/meja/orders/${id}`),
  choosePayment: (id: string, payWith: TablePayment) =>
    apiRequest<Order>(`/api/meja/orders/${id}`, {
      method: "PATCH",
      body: { payWith },
    }),
  sendProof: (id: string, image: Blob) =>
    apiRequest<Order>(`/api/meja/orders/${id}/bukti`, {
      method: "PUT",
      body: image,
    }),
  approveProof: (id: string) =>
    apiRequest<Order>(`/api/pos/orders/${id}`, {
      method: "PATCH",
      body: { qris: "setujui" },
    }),
  rejectProof: (id: string, reason: string) =>
    apiRequest<Order>(`/api/pos/orders/${id}`, {
      method: "PATCH",
      body: { qris: "tolak", reason },
    }),
};
