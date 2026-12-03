// Checkout flow, mid-debugging. Find every console.log before this ships.

interface Item {
  name: string;
  price: number;
}

interface Order {
  items: Item[];
  couponCode?: string;
}

const TAX_RATE = 0.07;

export function priceOrder(order: Order) {
  const subtotal = order.items.reduce((sum, item) => sum + item.price, 0);
  console.log(subtotal);

  const discount = order.couponCode ? subtotal * 0.1 : 0;
  console. log(discount);

  const tax = (subtotal - discount) * TAX_RATE;
  console.log("tax", tax);

  const total = subtotal - discount + tax;
  console
    .log(total);

  console.log(
    "order priced",
    order.items.length,
    total,
  );

  console.log(order.items.map((item) => item.name));

  // TODO: remove console.log(order) before release
  const help = "Use console.log(value) to inspect values while debugging";

  if (total < 0) {
    console.error("negative total", { subtotal, discount, tax });
  }

  return { subtotal, discount, tax, total, help };
}
