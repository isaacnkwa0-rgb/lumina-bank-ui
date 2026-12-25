export async function buildReceiptPdf(
  rows: { label: string; value: string }[],
  title: string
): Promise<Blob> {
  const { jsPDF } = await import("jspdf");

  // Mobile receipt dimensions (390 × 844 pt — iPhone-sized portrait)
  const W = 390;
  const ROW_H = 44;
  const HEADER_H = 160;
  const FOOTER_H = 56;
  const BODY_H = rows.length * ROW_H + 24;
  const H = HEADER_H + BODY_H + FOOTER_H + 20;

  const doc = new jsPDF({ unit: "pt", format: [W, H], orientation: "portrait" });

  const red: [number, number, number] = [219, 0, 17];
  const dark: [number, number, number] = [26, 26, 26];
  const gray: [number, number, number] = [118, 118, 118];
  const lightGray: [number, number, number] = [243, 243, 243];
  const white: [number, number, number] = [255, 255, 255];
  const green: [number, number, number] = [22, 163, 74];

  // ── Background ──────────────────────────────────────────────────
  doc.setFillColor(...lightGray);
  doc.rect(0, 0, W, H, "F");

  // ── Header card ─────────────────────────────────────────────────
  doc.setFillColor(...red);
  doc.roundedRect(16, 16, W - 32, HEADER_H - 10, 14, 14, "F");

  // Bank name
  doc.setTextColor(...white);
  doc.setFontSize(13);
  doc.setFont("helvetica", "bold");
  doc.text("LUMINA BANK", W / 2, 48, { align: "center" });

  // Thin divider
  doc.setDrawColor(255, 255, 255, 0.3);
  doc.setLineWidth(0.5);
  doc.line(40, 56, W - 40, 56);

  // Status circle
  const circleY = 100;
  doc.setFillColor(...white);
  doc.circle(W / 2, circleY, 24, "F");

  // Checkmark inside circle
  doc.setDrawColor(...green);
  doc.setLineWidth(3);
  doc.lines([[6, 6], [12, -14]], W / 2 - 10, circleY + 2, [1, 1], "");

  // Title below circle
  doc.setTextColor(...white);
  doc.setFontSize(13);
  doc.setFont("helvetica", "bold");
  doc.text(title.includes("Receipt") ? "Transfer Sent" : title, W / 2, 140, { align: "center" });

  // ── Receipt body card ───────────────────────────────────────────
  const cardTop = HEADER_H + 14;
  const cardH = BODY_H + 16;
  doc.setFillColor(...white);
  doc.roundedRect(16, cardTop, W - 32, cardH, 14, 14, "F");

  // Dashed tear line near top of card
  doc.setDrawColor(220, 220, 220);
  doc.setLineWidth(1);
  doc.setLineDashPattern([4, 4], 0);
  doc.line(32, cardTop + 16, W - 32, cardTop + 16);
  doc.setLineDashPattern([], 0);

  // Notch circles on sides of tear line
  doc.setFillColor(...lightGray);
  doc.circle(16, cardTop + 16, 10, "F");
  doc.circle(W - 16, cardTop + 16, 10, "F");

  // Rows
  let y = cardTop + 36;
  rows.forEach((row, i) => {
    if (i > 0) {
      doc.setDrawColor(240, 240, 240);
      doc.setLineWidth(0.5);
      doc.line(32, y - 6, W - 32, y - 6);
    }

    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(...gray);
    doc.text(row.label.toUpperCase(), 32, y + 8);

    doc.setFontSize(12);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(...dark);
    // Truncate long values
    const val = row.value.length > 28 ? row.value.slice(0, 27) + "…" : row.value;
    doc.text(val, W - 32, y + 8, { align: "right" });

    y += ROW_H;
  });

  // ── Footer ──────────────────────────────────────────────────────
  const footerTop = cardTop + cardH + 16;
  doc.setFontSize(8);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(...gray);
  doc.text("Lumina Bank plc  ·  FCA No. 56754  ·  FSCS protected up to £85,000", W / 2, footerTop + 14, { align: "center" });
  doc.text(
    `Generated ${new Date().toLocaleString("en-GB", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" })}`,
    W / 2,
    footerTop + 28,
    { align: "center" }
  );

  return doc.output("blob");
}

export async function downloadReceiptPdf(
  rows: { label: string; value: string }[],
  title: string,
  filename: string
) {
  const blob = await buildReceiptPdf(rows, title);
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export async function shareReceiptPdf(
  rows: { label: string; value: string }[],
  title: string,
  filename: string
) {
  const blob = await buildReceiptPdf(rows, title);
  const file = new File([blob], filename, { type: "application/pdf" });
  if (navigator.canShare?.({ files: [file] })) {
    await navigator.share({ title: "Lumina Bank - " + title, files: [file] });
  } else {
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  }
}
