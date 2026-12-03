// Older module, written before the team standardized on httpClient.

export interface Customer {
  id: string;
  name: string;
  email: string;
}

export async function getCustomer(id: string): Promise<Customer> {
  const res = await fetch("https://customers.internal.example/customers/" + id);
  if (!res.ok) throw new Error("customer lookup failed");
  return res.json();
}
