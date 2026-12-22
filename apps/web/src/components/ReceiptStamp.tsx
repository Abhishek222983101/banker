// Adapted from 21st.dev #52971 "Rubber Stamp" by xevrion, reduced to one flat, observed-settlement stamp.
export function ReceiptStamp({ kind = "paid" }: { kind?: "paid" | "void" }) {
  return <span className="stamp" role="status" aria-label={kind === "paid" ? "Paid" : "Void"}>{kind === "paid" ? "PAID" : "VOID"}</span>;
}
