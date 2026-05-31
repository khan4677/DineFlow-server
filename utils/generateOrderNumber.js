export const generateOrderNumber = () => {
  const date = new Date().toISOString().slice(0, 10).replace(/-/g, "");
  const random = String(Math.floor(Math.random() * 9999)).padStart(4, "0");
  return `ORD-${date}-${random}`;
};
