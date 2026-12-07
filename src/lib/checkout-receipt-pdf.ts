import "server-only";
import PDFDocument from "pdfkit";
import type { CheckoutReceipt } from "./checkout-receipt";

const ink = "#422016";
const muted = "#725347";
const accent = "#A51E12";
const divider = "#EADFCC";

export function createCheckoutReceiptPdf(receipt: CheckoutReceipt): Promise<Buffer> {
  const title = receipt.testOrder ? "Test order receipt" : "Order receipt";
  return new Promise((resolve, reject) => {
    const pdf = new PDFDocument({
      size: "LETTER",
      margin: 48,
      bufferPages: true,
      info: {
        Title: `Spice Karavan ${title.toLowerCase()} ${receipt.reference}`,
        Author: "Spice Karavan",
      },
    });
    const chunks: Buffer[] = [];
    pdf.on("data", chunk => chunks.push(chunk));
    pdf.once("end", () => resolve(Buffer.concat(chunks)));
    pdf.once("error", reject);

    const left = pdf.page.margins.left;
    const right = pdf.page.width - pdf.page.margins.right;
    const width = right - left;
    const columns = [
      { x: left, width: width - 235, align: "left" },
      { x: right - 222, width: 48, align: "right" },
      { x: right - 162, width: 72, align: "right" },
      { x: right - 78, width: 78, align: "right" },
    ] as const;

    function drawRow(values: string[], top: number) {
      columns.forEach(({ x, width, align }, index) => {
        pdf.text(values[index], x, top, { width, align });
      });
    }

    function drawItemHeader() {
      pdf.font("Helvetica-Bold").fontSize(10).fillColor(muted);
      drawRow(["Item", "Qty", "Unit price", "Amount"], pdf.y);
      const tableTop = pdf.y + 10;
      pdf.strokeColor(divider).moveTo(left, tableTop).lineTo(right, tableTop).stroke();
      return tableTop;
    }

    pdf.font("Helvetica-Bold").fontSize(11).fillColor(accent);
    pdf.text("Spice Karavan", left, pdf.page.margins.top);
    pdf.font("Times-Bold").fontSize(30).fillColor(ink).moveDown(0.3);
    pdf.text(title);

    pdf.font("Helvetica").fontSize(11).fillColor(muted).moveDown(0.9);
    const metaTop = pdf.y;
    pdf.text(`Order reference  ${receipt.reference}`, left, metaTop, { width: width / 2 });
    pdf.text(`Paid on  ${receipt.date}`, left + width / 2, metaTop, { width: width / 2, align: "right" });
    if (receipt.paymentMethod) pdf.text(receipt.paymentMethod, left, pdf.y + 5, { width });
    pdf.moveDown(1.6);

    let rowTop = drawItemHeader();
    const totalsHeight = 56 + receipt.charges.length * 19;

    receipt.items.forEach((item, index) => {
      pdf.font("Helvetica").fontSize(11);
      const rowHeight = Math.ceil(pdf.heightOfString(item.name, { width: columns[0].width })) + 20;
      const remainingHeight = index === receipt.items.length - 1 ? rowHeight + totalsHeight : rowHeight;
      if (rowTop + remainingHeight > pdf.page.height - 76) {
        pdf.addPage();
        pdf.font("Times-Bold").fontSize(20).fillColor(ink);
        pdf.text(`${title}  ${receipt.reference}`).moveDown(0.8);
        rowTop = drawItemHeader();
        pdf.font("Helvetica").fontSize(11);
      }
      pdf.fillColor(ink);
      drawRow([item.name, String(item.quantity), item.unitPrice, item.amount], rowTop + 10);
      rowTop += rowHeight;
      pdf.strokeColor(divider).moveTo(left, rowTop).lineTo(right, rowTop).stroke();
    });

    const totalsLeft = right - 236;
    let totalRow = rowTop + 14;
    receipt.charges.forEach(charge => {
      pdf.font("Helvetica").fontSize(11).fillColor(muted);
      pdf.text(charge.label, totalsLeft, totalRow, { width: 118 });
      pdf.text(charge.amount, right - 118, totalRow, { width: 118, align: "right" });
      totalRow += 19;
    });
    pdf.strokeColor(divider).moveTo(totalsLeft, totalRow).lineTo(right, totalRow).stroke();
    pdf.font("Helvetica-Bold").fontSize(14).fillColor(ink);
    pdf.text("Total paid", totalsLeft, totalRow + 12, { width: 96 });
    pdf.text(`${receipt.total} ${receipt.currency}`, right - 140, totalRow + 12, { width: 140, align: "right" });

    const { start, count } = pdf.bufferedPageRange();
    if (count > 1) {
      for (let index = 0; index < count; index++) {
        pdf.switchToPage(start + index);
        pdf.font("Helvetica").fontSize(9).fillColor(muted);
        pdf.text(`${index + 1} / ${count}`, left, pdf.page.height - 63, { width, align: "right" });
      }
    }
    pdf.end();
  });
}
