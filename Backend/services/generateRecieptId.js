import { PaymentsSchema } from "../models/payments.js";

export async function generateReceiptId() {
  // Find the latest payment ordered by receiptId (descending)
  const lastPayment = await PaymentsSchema.findOne().sort({ receiptId: -1 });

  let newReceiptId = 66000; // default starting value

  if (lastPayment && typeof lastPayment.receiptId === "number" && !isNaN(lastPayment.receiptId)) {
    newReceiptId = lastPayment.receiptId + 1;
  }


  return newReceiptId;
}


