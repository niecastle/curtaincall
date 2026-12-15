export function ticketNo(orderId: string, seat: string) {
  return `T${orderId.slice(-6)}${seat.trim()}`;
}