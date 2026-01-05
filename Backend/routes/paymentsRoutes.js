import express from "express"
import { PaymentsSchema } from "../models/payments.js"
import { verifyUser } from "../middlewares/userAuth.js"
import PDFDocument from "pdfkit";
import User from "../models/user.js";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url"
import { generateReceiptId } from "../services/generateRecieptId.js";


const paymentsRouter = express.Router()

paymentsRouter.post("/payments", verifyUser, async (req, res) => {
    try {
        const { user, customerName, phone, service } = req.body;
        const receiptId = await generateReceiptId();

        // Save payment data
        const newPayment = new PaymentsSchema({ user, customerName, phone, service, receiptId });
        await newPayment.save();

        const userData = await User.findById(user);
        if (!userData) return res.status(404).json({ success: false, message: "User not found" });

        const doc = new PDFDocument({ margin: 0 });
        let buffers = [];
        doc.on("data", buffers.push.bind(buffers));
        doc.on("end", () => {
            const pdfData = Buffer.concat(buffers);
            res.writeHead(200, {
                "Content-Type": "application/pdf",
                "Content-Disposition": "inline; filename=receipt.pdf",
            }).end(pdfData);
        });

        const __filename = fileURLToPath(import.meta.url);
        const __dirname = path.dirname(__filename);
        const logoPath = path.join(__dirname, "../uploads/emithramlogo.png");
        if (!fs.existsSync(logoPath)) throw new Error("Logo file not found");
        const logoBuffer = fs.readFileSync(logoPath);

        // ---------- Layout + colors ----------
        const left = 50;
        const right = 50;
        const contentWidth = doc.page.width - left - right;

        const colors = {
            primary: "#009688",        // teal header + footer
            stripe: "#E9FFFB",        // light bar
            text: "#111827",        // main text
            muted: "#6B7280",        // secondary text
            border: "#DCEAF0",        // card border
            divider: "#E7EEF3",        // row divider
            accent: "#4C52A3"         // accent rule (header/total)
        };

        const formatINR = (n) =>
            Number(n).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

        // ---------- Header ----------
        const headerHeight = 120;
        doc.rect(0, 0, doc.page.width, headerHeight).fill(colors.primary);

        // Right logo (keep yours)
        const logoWidth = 250;
        const logoX = doc.page.width - logoWidth - 30;
        const logoY = -5;
        doc.image(logoBuffer, logoX, logoY, { width: logoWidth });

        // Company block under logo
        let companyY = 50;
        doc.fillColor("white").font("Helvetica-Bold").fontSize(12)
            .text("e-Mithram CSP", logoX, companyY);

        companyY += 18;
        doc.font("Helvetica").fontSize(10)
            .text(`${userData.location.place}, ${userData.location.district}, ${userData.location.state}`, logoX, companyY);

        companyY += 14;
        doc.text(`Phone: ${userData.mobile} | Email: ${userData.email}`, logoX, companyY);

        companyY += 14;
        doc.font("Helvetica-Bold")
            .text(`Centre ID: ${userData.centre_id}`, logoX, companyY);

        // Big title on the left
        doc.fillColor("white").font("Helvetica").fontSize(40).text("Receipt", left, 40);

        // ---------- Thin light bar under header ----------
        doc.font("Helvetica-Bold").fontSize(12);
        const stripeHeight = 32;
        const stripeY = headerHeight; // sits flush under header
        doc.save().rect(0, stripeY, doc.page.width, stripeHeight).fill(colors.stripe).restore();

        const now = new Date();
        const dateTime = now.toLocaleString("en-IN", {
            day: "2-digit",
            month: "long",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit",
            hour12: true
        });

        // Center text vertically inside the stripe
        const stripeTextY = stripeY + Math.round((stripeHeight - doc.currentLineHeight()) / 2) + 1;

        doc.fillColor(colors.text)
            .text(`Receipt no: ${receiptId}`, left, stripeTextY)
            .text(`${dateTime}`, left, stripeTextY, { width: contentWidth, align: "right" });

        // ---------- Billed to ----------
        const billedTop = stripeY + stripeHeight + 22;

        doc.font("Helvetica-Bold").fontSize(12).fillColor(colors.muted).text("Billed to:", left, billedTop);

        doc.font("Helvetica-Bold").fontSize(20).fillColor(colors.text).text(customerName, left, billedTop + 18);
        doc.font("Helvetica").fontSize(16).fillColor(colors.muted).text(`+91 ${phone}`, left, billedTop + 42);

        // ---------- Services card (rounded, with dividers) ----------
        const cardX = left;
        const cardY = billedTop + 80; // pushes down to match screenshot spacing
        const cardW = contentWidth;
        const radius = 14;

        // Fixed row metrics (fits your screenshot)
        const pad = 22;
        const headerRowH = 34;
        const rowH = 36;
        const totalRowH = 40;

        // Precompute card height
        const cardH = pad + headerRowH + (service.length * rowH) + totalRowH + pad + 22; // +22 for the thick line area

        // Card background + border
        doc.save()
            .roundedRect(cardX, cardY, cardW, cardH, radius)
            .fillAndStroke("#FFFFFF", colors.border)
            .restore();

        // Inside card
        let y = cardY + pad;
        const nameColX = cardX + pad;
        const amountColX = cardX + cardW - pad;
        const headerWidth = cardW - pad * 2;

        // Header row
        doc.font("Helvetica").fontSize(16).fillColor(colors.muted);
        doc.text("Service Name", nameColX, y);
        doc.text("Amount", nameColX, y, { width: headerWidth, align: "right" });

        // Accent line below header
        y += headerRowH;
        doc.save()
            .moveTo(nameColX, y)
            .lineTo(cardX + cardW - pad, y)
            .lineWidth(2)
            .stroke(colors.accent)
            .restore();

        // Service rows
        doc.font("Helvetica").fontSize(12).fillColor(colors.text);
        service.forEach((s, i) => {
            const rowY = y + 10 + i * rowH; // small top padding within each row

            // Name
            doc.text(s.servicename, nameColX, rowY, {
                width: headerWidth - 120, // leave space for right column
                continued: false
            });

            // Amount (right aligned with ₹)
            doc.text(`Rs ${formatINR(s.amount)}`, nameColX, rowY, {
                width: headerWidth,
                align: "right"
            });

            // Divider (skip after last row)
            if (i < service.length - 1) {
                const lineY = rowY + rowH - 14;
                doc.save()
                    .moveTo(nameColX, lineY)
                    .lineTo(cardX + cardW - pad, lineY)
                    .lineWidth(1)
                    .stroke(colors.divider)
                    .restore();
            }
        });

        // Thick line above total
        const totalLineY = y + 10 + service.length * rowH;
        doc.save()
            .moveTo(nameColX, totalLineY)
            .lineTo(cardX + cardW - pad, totalLineY)
            .lineWidth(2)
            .stroke(colors.accent)
            .restore();

        // Total row
        const totalValue = service.reduce((sum, s) => sum + Number(s.amount || 0), 0);
        const totalY = totalLineY + 12;

        doc.font("Helvetica-Bold").fontSize(16).fillColor(colors.text)
            .text("Total Amount", nameColX, totalY);

        doc.text(`Rs ${formatINR(totalValue)}`, nameColX, totalY, {
            width: headerWidth,
            align: "right"
        });

        // ---------- Footer ----------
        const footerHeight = 30;
        const footerY = doc.page.height - footerHeight;

        doc.fillColor(colors.primary).rect(0, footerY, doc.page.width, footerHeight).fill();

        doc.fillColor("white").fontSize(10).text(
            "Think green — avoid printing this bill unless necessary.",
            0,
            footerY + 8,
            { width: doc.page.width, align: "center" }
        );

        doc.end();
    } catch (error) {
        res.status(500).json({ success: false, message: "Payment add failed" });
    }
});


paymentsRouter.get('/payments', verifyUser, async (req, res) => {
    try {
        const payments = await PaymentsSchema.find().populate("user", "mobile centre_id")
        res.status(200).json({ success: true, message: "Payments getting succesfully", payments })
    } catch (error) {
        res.status(500).json({ success: false, message: 'Error getting Payments' })
    }
})

paymentsRouter.get('/payments-user', verifyUser, async (req, res) => {
    try {
        const payments = await PaymentsSchema.find({ user: req.user._id })
        if (!payments) {
            return res.status(400).json({ success: false, message: "Payment not found" })
        }
        res.status(200).json({ success: true, message: "Payment getting succesfully", payments })
    } catch (error) {
        res.status(500).json({ success: false, message: "Error getting payment" })
    }
})

paymentsRouter.delete('/payments/:id', verifyUser, async (req, res) => {
    try {
        const deletepayment = await PaymentsSchema.findByIdAndDelete(req.params.id)
        res.status(200).json({ success: true, message: "Payment delete successfully", deletepayment })
    } catch (error) {
        res.status(500).json({ success: false, message: "Payment delete Error" })
    }
})

export default paymentsRouter