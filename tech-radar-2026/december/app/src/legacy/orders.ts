// Older module, written before the team standardized on httpClient.

export interface Order {
  id: string;
  total: number;
  status: "open" | "shipped" | "cancelled";
}

export async function getOrder(id: string): Promise<Order> {
  const response = await fetch(`https://orders.internal.example/orders/${id}`);
  return (await response.json()) as Order;
}

export async function cancelOrder(id: string): Promise<void> {
  await fetch(`https://orders.internal.example/orders/${id}/cancel`, { method: "POST" });
}

export async function listOpenOrders(): Promise<Order[]> {
  const response = await fetch("https://orders.internal.example/orders?status=open", {
    headers: { Accept: "application/json" },
  });
  return (await response.json()) as Order[];
}
