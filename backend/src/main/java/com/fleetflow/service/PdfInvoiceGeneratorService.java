package com.fleetflow.service;

import com.fleetflow.entity.Invoice;
import com.fleetflow.entity.Shipment;
import com.lowagie.text.Document;
import com.lowagie.text.DocumentException;
import com.lowagie.text.Element;
import com.lowagie.text.Font;
import com.lowagie.text.FontFactory;
import com.lowagie.text.PageSize;
import com.lowagie.text.Paragraph;
import com.lowagie.text.Phrase;
import com.lowagie.text.pdf.PdfPCell;
import com.lowagie.text.pdf.PdfPTable;
import com.lowagie.text.pdf.PdfWriter;
import org.springframework.stereotype.Service;

import java.awt.Color;
import java.io.ByteArrayOutputStream;
import java.math.BigDecimal;
import java.time.format.DateTimeFormatter;

@Service
public class PdfInvoiceGeneratorService {

    private static final Color PRIMARY_NAVY = new Color(7, 20, 38);
    private static final Color ACCENT_BLUE = new Color(37, 99, 235);
    private static final Color BG_LIGHT = new Color(248, 250, 252);
    private static final Color TEXT_DARK = new Color(15, 23, 42);
    private static final Color BORDER_GRAY = new Color(226, 232, 240);

    private static final DateTimeFormatter DATE_FORMATTER = DateTimeFormatter.ofPattern("MMM dd, yyyy");

    public byte[] generateInvoicePdf(Invoice invoice) {
        Document document = new Document(PageSize.A4, 36, 36, 40, 40);
        ByteArrayOutputStream out = new ByteArrayOutputStream();

        try {
            PdfWriter.getInstance(document, out);
            document.open();

            // 1. Company Header Banner
            PdfPTable headerTable = new PdfPTable(2);
            headerTable.setWidthPercentage(100);
            headerTable.setWidths(new float[]{60, 40});

            // Company Info
            PdfPCell companyCell = new PdfPCell();
            companyCell.setBorder(PdfPCell.NO_BORDER);
            Font brandFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 18, PRIMARY_NAVY);
            Paragraph brandTitle = new Paragraph("FLEETFLOW", brandFont);
            Font tagFont = FontFactory.getFont(FontFactory.HELVETICA, 10, ACCENT_BLUE);
            Paragraph brandTag = new Paragraph("Smart Logistics & Fleet Management System", tagFont);
            Font addressFont = FontFactory.getFont(FontFactory.HELVETICA, 8, Color.GRAY);
            Paragraph address = new Paragraph("100 Tech Fleet Blvd, Logistics Hub\nsupport@fleetflow.local | +1 (800) 555-FLOW", addressFont);
            companyCell.addElement(brandTitle);
            companyCell.addElement(brandTag);
            companyCell.addElement(address);
            headerTable.addCell(companyCell);

            // Invoice Title & Number
            PdfPCell invoiceCell = new PdfPCell();
            invoiceCell.setBorder(PdfPCell.NO_BORDER);
            invoiceCell.setHorizontalAlignment(Element.ALIGN_RIGHT);
            Font invTitleFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 22, PRIMARY_NAVY);
            Paragraph invTitle = new Paragraph("INVOICE", invTitleFont);
            invTitle.setAlignment(Element.ALIGN_RIGHT);
            Font invNumFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 11, TEXT_DARK);
            Paragraph invNum = new Paragraph("Invoice #: " + invoice.getInvoiceNumber(), invNumFont);
            invNum.setAlignment(Element.ALIGN_RIGHT);
            Font dateFont = FontFactory.getFont(FontFactory.HELVETICA, 9, Color.DARK_GRAY);
            Paragraph datePara = new Paragraph("Issue Date: " + invoice.getIssueDate().format(DATE_FORMATTER) +
                    "\nDue Date: " + invoice.getDueDate().format(DATE_FORMATTER), dateFont);
            datePara.setAlignment(Element.ALIGN_RIGHT);
            
            // Status Tag
            Color statusColor = "PAID".equalsIgnoreCase(invoice.getPaymentStatus().name()) ? new Color(22, 101, 52) : new Color(180, 83, 9);
            Font statusFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 10, statusColor);
            Paragraph statusPara = new Paragraph("Status: " + invoice.getPaymentStatus().name(), statusFont);
            statusPara.setAlignment(Element.ALIGN_RIGHT);

            invoiceCell.addElement(invTitle);
            invoiceCell.addElement(invNum);
            invoiceCell.addElement(datePara);
            invoiceCell.addElement(statusPara);
            headerTable.addCell(invoiceCell);

            document.add(headerTable);
            document.add(new Paragraph(" "));

            // 2. Bill To & Shipment Details Cards
            PdfPTable detailsTable = new PdfPTable(2);
            detailsTable.setWidthPercentage(100);
            detailsTable.setWidths(new float[]{50, 50});

            // Bill To Box
            PdfPCell billToCell = new PdfPCell();
            billToCell.setBackgroundColor(BG_LIGHT);
            billToCell.setBorderColor(BORDER_GRAY);
            billToCell.setPadding(12);
            Font sectionTitleFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 11, PRIMARY_NAVY);
            billToCell.addElement(new Paragraph("BILLED TO", sectionTitleFont));
            Font textFont = FontFactory.getFont(FontFactory.HELVETICA, 9, TEXT_DARK);
            String customerName = invoice.getCustomer() != null ? invoice.getCustomer().getCustomerName() : "Valued Customer";
            String customerEmail = invoice.getCustomer() != null ? invoice.getCustomer().getEmail() : "N/A";
            String customerPhone = invoice.getCustomer() != null && invoice.getCustomer().getPhone() != null ? invoice.getCustomer().getPhone() : "N/A";
            String customerAddr = invoice.getCustomer() != null && invoice.getCustomer().getAddress() != null ? invoice.getCustomer().getAddress() : "N/A";
            billToCell.addElement(new Paragraph(customerName + "\nEmail: " + customerEmail + "\nPhone: " + customerPhone + "\nAddress: " + customerAddr, textFont));
            detailsTable.addCell(billToCell);

            // Shipment Reference Box
            PdfPCell shipmentCell = new PdfPCell();
            shipmentCell.setBackgroundColor(BG_LIGHT);
            shipmentCell.setBorderColor(BORDER_GRAY);
            shipmentCell.setPadding(12);
            shipmentCell.addElement(new Paragraph("LOGISTICS REFERENCE", sectionTitleFont));
            Shipment s = invoice.getShipment();
            if (s != null) {
                String trk = s.getTrackingNumber();
                String route = (s.getPickupAddress() != null ? s.getPickupAddress() : "Origin") + " -> " +
                        (s.getDestinationAddress() != null ? s.getDestinationAddress() : "Destination");
                String weight = s.getWeight() != null ? s.getWeight() + " kg" : "N/A";
                String cargo = s.getPackageDescription() != null ? s.getPackageDescription() : "General Cargo";
                shipmentCell.addElement(new Paragraph("Tracking #: " + trk + "\nRoute: " + route + "\nPackage: " + cargo + "\nWeight: " + weight, textFont));
            } else {
                shipmentCell.addElement(new Paragraph("Direct logistics invoice service.", textFont));
            }
            detailsTable.addCell(shipmentCell);

            document.add(detailsTable);
            document.add(new Paragraph(" "));

            // 3. Itemized Charges Table
            PdfPTable itemsTable = new PdfPTable(4);
            itemsTable.setWidthPercentage(100);
            itemsTable.setWidths(new float[]{45, 15, 20, 20});

            // Table Header
            String[] headers = {"Description", "Qty", "Unit Price", "Total"};
            for (String h : headers) {
                PdfPCell cell = new PdfPCell(new Phrase(h, FontFactory.getFont(FontFactory.HELVETICA_BOLD, 9, Color.WHITE)));
                cell.setBackgroundColor(PRIMARY_NAVY);
                cell.setPadding(8);
                cell.setHorizontalAlignment("Description".equals(h) ? Element.ALIGN_LEFT : Element.ALIGN_RIGHT);
                itemsTable.addCell(cell);
            }

            // Line items
            String desc = s != null ? "Freight Shipment Services (" + s.getTrackingNumber() + ")" : "Logistics & Fleet Transport Services";
            BigDecimal subtotal = invoice.getSubtotal() != null ? invoice.getSubtotal() : BigDecimal.ZERO;
            BigDecimal tax = invoice.getTax() != null ? invoice.getTax() : BigDecimal.ZERO;
            BigDecimal total = invoice.getTotalAmount() != null ? invoice.getTotalAmount() : subtotal.add(tax);

            addTableRow(itemsTable, desc, "1", "$" + subtotal.toString(), "$" + subtotal.toString(), false);
            if (tax.compareTo(BigDecimal.ZERO) > 0) {
                addTableRow(itemsTable, "Logistics Tax & Handling Surcharge", "1", "$" + tax.toString(), "$" + tax.toString(), false);
            }

            document.add(itemsTable);
            document.add(new Paragraph(" "));

            // 4. Financial Summary Block
            PdfPTable summaryTable = new PdfPTable(2);
            summaryTable.setWidthPercentage(45);
            summaryTable.setHorizontalAlignment(Element.ALIGN_RIGHT);
            summaryTable.setWidths(new float[]{50, 50});

            addSummaryRow(summaryTable, "Subtotal:", "$" + subtotal.toString(), false);
            addSummaryRow(summaryTable, "Tax:", "$" + tax.toString(), false);
            addSummaryRow(summaryTable, "Total Due:", "$" + total.toString(), true);

            document.add(summaryTable);
            document.add(new Paragraph(" "));

            // 5. Payment Details & Notes Footer
            PdfPTable footerTable = new PdfPTable(1);
            footerTable.setWidthPercentage(100);
            PdfPCell footerCell = new PdfPCell();
            footerCell.setBackgroundColor(BG_LIGHT);
            footerCell.setBorderColor(BORDER_GRAY);
            footerCell.setPadding(10);
            Font notesTitleFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 9, PRIMARY_NAVY);
            footerCell.addElement(new Paragraph("PAYMENT INSTRUCTIONS & TERMS", notesTitleFont));
            Font notesFont = FontFactory.getFont(FontFactory.HELVETICA, 8, Color.DARK_GRAY);
            String noteText = invoice.getNotes() != null && !invoice.getNotes().isBlank() ? invoice.getNotes()
                    : "Payments can be made via credit card, bank transfer, or corporate account. Thank you for partnering with FleetFlow Logistics.";
            footerCell.addElement(new Paragraph(noteText, notesFont));
            footerTable.addCell(footerCell);

            document.add(footerTable);

            document.close();
        } catch (DocumentException e) {
            throw new RuntimeException("Failed to generate PDF invoice", e);
        }

        return out.toByteArray();
    }

    private void addTableRow(PdfPTable table, String item, String qty, String rate, String amount, boolean highlight) {
        Font font = FontFactory.getFont(FontFactory.HELVETICA, 9, TEXT_DARK);
        PdfPCell c1 = new PdfPCell(new Phrase(item, font));
        PdfPCell c2 = new PdfPCell(new Phrase(qty, font));
        PdfPCell c3 = new PdfPCell(new Phrase(rate, font));
        PdfPCell c4 = new PdfPCell(new Phrase(amount, font));

        c1.setPadding(8);
        c2.setPadding(8);
        c3.setPadding(8);
        c4.setPadding(8);

        c2.setHorizontalAlignment(Element.ALIGN_RIGHT);
        c3.setHorizontalAlignment(Element.ALIGN_RIGHT);
        c4.setHorizontalAlignment(Element.ALIGN_RIGHT);

        c1.setBorderColor(BORDER_GRAY);
        c2.setBorderColor(BORDER_GRAY);
        c3.setBorderColor(BORDER_GRAY);
        c4.setBorderColor(BORDER_GRAY);

        table.addCell(c1);
        table.addCell(c2);
        table.addCell(c3);
        table.addCell(c4);
    }

    private void addSummaryRow(PdfPTable table, String label, String value, boolean isTotal) {
        Font labelFont = isTotal ? FontFactory.getFont(FontFactory.HELVETICA_BOLD, 11, PRIMARY_NAVY) : FontFactory.getFont(FontFactory.HELVETICA, 9, TEXT_DARK);
        Font valueFont = isTotal ? FontFactory.getFont(FontFactory.HELVETICA_BOLD, 12, ACCENT_BLUE) : FontFactory.getFont(FontFactory.HELVETICA, 9, TEXT_DARK);

        PdfPCell c1 = new PdfPCell(new Phrase(label, labelFont));
        PdfPCell c2 = new PdfPCell(new Phrase(value, valueFont));

        c1.setPadding(5);
        c2.setPadding(5);
        c1.setBorder(PdfPCell.NO_BORDER);
        c2.setBorder(PdfPCell.NO_BORDER);
        c2.setHorizontalAlignment(Element.ALIGN_RIGHT);

        table.addCell(c1);
        table.addCell(c2);
    }
}
