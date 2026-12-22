// Observed-settlement stamp for the result page.
export function ReceiptStamp({ kind = "paid" }: { kind?: "paid" | "void" }) {
  return <span className="stamp" role="status" aria-label={kind === "paid" ? "Paid" : "Void"}>{kind === "paid" ? "PAID" : "VOID"}</span>;
}
