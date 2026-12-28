import ExcelJS from "exceljs";
import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
import type { PublicEvent, PublicParticipant, WishlistItemRecord } from "@/types";
import { formatCurrency } from "@/lib/utils";

export interface ExportRow {
  participantName: string;
  wishTitle: string;
  category: string;
  estimatedPrice: string;
  priority: string;
  description: string;
  productUrl: string;
}

export function buildExportRows(
  event: PublicEvent,
  participants: PublicParticipant[],
  wishes: WishlistItemRecord[]
): ExportRow[] {
  const participantMap = new Map(participants.map((p) => [p.id, p]));
  const rows: ExportRow[] = [];

  for (const wish of wishes) {
    const owner = participantMap.get(wish.participant_id);
    if (!owner) continue;
    rows.push({
      participantName: owner.display_name,
      wishTitle: wish.title,
      category: wish.category,
      estimatedPrice:
        wish.estimated_price !== null
          ? formatCurrency(wish.estimated_price, event.currency)
          : "—",
      priority: wish.priority === "must_have" ? "Must Have" : "Nice to Have",
      description: wish.description || "—",
      productUrl: wish.product_url || "—",
    });
  }

  return rows.sort((a, b) => a.participantName.localeCompare(b.participantName));
}

export async function generateExcelBuffer(
  event: PublicEvent,
  rows: ExportRow[]
): Promise<Buffer> {
  const workbook = new ExcelJS.Workbook();
  workbook.creator = "The Secret Santa Club";
  workbook.created = new Date();

  const sheet = workbook.addWorksheet("Wishlists", {
    views: [{ state: "frozen", ySplit: 3 }],
  });

  sheet.mergeCells("A1:G1");
  const titleCell = sheet.getCell("A1");
  titleCell.value = `${event.name} — Christmas Wishlists`;
  titleCell.font = { size: 15, bold: true, color: { argb: "FF0B3027" } };
  titleCell.alignment = { vertical: "middle", horizontal: "left" };

  sheet.mergeCells("A2:G2");
  const subCell = sheet.getCell("A2");
  subCell.value = `Budget: ${formatCurrency(event.minimum_budget, event.currency)} – ${formatCurrency(event.maximum_budget, event.currency)} | Total Wishes: ${rows.length}`;
  subCell.font = { size: 10, italic: true, color: { argb: "FF555555" } };

  const headerRow = sheet.addRow([
    "Participant",
    "Wishlist Item",
    "Category",
    "Estimated Price",
    "Priority",
    "Description",
    "Product URL",
  ]);
  headerRow.eachCell((cell) => {
    cell.font = { bold: true, color: { argb: "FFFFFFFF" } };
    cell.fill = {
      type: "pattern",
      pattern: "solid",
      fgColor: { argb: "FF0B3027" },
    };
    cell.alignment = { vertical: "middle", horizontal: "left" };
  });

  for (const row of rows) {
    sheet.addRow([
      row.participantName,
      row.wishTitle,
      row.category,
      row.estimatedPrice,
      row.priority,
      row.description,
      row.productUrl,
    ]);
  }

  sheet.columns = [
    { width: 22 },
    { width: 30 },
    { width: 22 },
    { width: 16 },
    { width: 14 },
    { width: 40 },
    { width: 36 },
  ];

  const arrayBuffer = await workbook.xlsx.writeBuffer();
  return Buffer.from(arrayBuffer);
}

export function generatePdfBuffer(event: PublicEvent, rows: ExportRow[]): Buffer {
  const doc = new jsPDF({ orientation: "landscape", unit: "pt", format: "a4" });

  doc.setFillColor(11, 48, 39);
  doc.rect(0, 0, doc.internal.pageSize.getWidth(), 72, "F");

  doc.setTextColor(216, 182, 106);
  doc.setFontSize(10);
  doc.text("THE SECRET SANTA CLUB", 40, 26);

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(18);
  doc.text(`${event.name} — Wishlists`, 40, 50);

  doc.setTextColor(60, 60, 60);
  doc.setFontSize(10);
  doc.text(
    `Gift Budget: ${formatCurrency(event.minimum_budget, event.currency)} – ${formatCurrency(
      event.maximum_budget,
      event.currency
    )}   |   Submitted Wishes: ${rows.length}   |   Private credentials & Secret Santa pairings excluded`,
    40,
    92
  );

  autoTable(doc, {
    startY: 108,
    head: [["Participant", "Gift Item", "Category", "Est. Price", "Priority", "Description", "Link"]],
    body: rows.map((r) => [
      r.participantName,
      r.wishTitle,
      r.category,
      r.estimatedPrice,
      r.priority,
      r.description.slice(0, 120),
      r.productUrl === "—" ? "—" : r.productUrl.slice(0, 60),
    ]),
    styles: {
      fontSize: 8.5,
      cellPadding: 5,
      overflow: "linebreak",
    },
    headStyles: {
      fillColor: [11, 48, 39],
      textColor: [248, 243, 232],
      fontStyle: "bold",
    },
    alternateRowStyles: {
      fillColor: [248, 243, 232],
    },
    margin: { left: 40, right: 40 },
  });

  const arrayBuffer = doc.output("arraybuffer");
  return Buffer.from(arrayBuffer);
}
