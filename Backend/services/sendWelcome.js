// utils/sendWelcome.js
import fs from "fs";
import path from "path";
import nodemailer from "nodemailer";
import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import User from "../models/user.js";

export async function sendWelcomeEmail(userId) {
  try {
    // 1. Fetch user
    const user = await User.findById(userId);
    if (!user) throw new Error("User not found");

    const { name, centre_id, expiry_date, email } = user;

    // 2. Load template PDF
    const templatePath = path.join(process.cwd(), "templates", "welcome.pdf");
    const existingPdfBytes = fs.readFileSync(templatePath);

    // 3. Create new PDF
    const pdfDoc = await PDFDocument.load(existingPdfBytes);
    const pages = pdfDoc.getPages();
    const firstPage = pages[0];
    const boldFont = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

    // 4. Insert fields
    firstPage.drawText(`${name},`, { x: 99, y: 661, size: 12, font: boldFont, color: rgb(0, 0, 0) });
    firstPage.drawText(centre_id, { x: 335, y: 604, size: 12, font: boldFont, color: rgb(0, 0, 0) });

    const options = { year: "numeric", month: "long", day: "numeric" };
    const formattedDate = expiry_date.toLocaleDateString("en-US", options);

    firstPage.drawText(`${formattedDate}`, { x: 68, y: 588, size: 12, font: boldFont, color: rgb(0, 0, 0) });

    // 5. Save PDF
    const pdfBytes = await pdfDoc.save();

    // 6. Create mail transporter
    let transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: `${process.env.EMAIL_USER}`, 
        pass: `${process.env.EMAIL_PASS}`, 
      },
    });

    // 7. Email content
    const htmlContent = `
      <div style="font-family: Arial, sans-serif; text-align: center;">
        <h2 style="color: #4CAF50;">Welcome to Our Service 🎉</h2>
        <p style="font-size: 16px;">Dear ${name}, your Welcome Kit is attached below.</p>
      </div>
    `;

    // 8. Send email with attachment
    await transporter.sendMail({
      from: '"My App" <estaji2002@gmail.com>',
      to: email, 
      subject: "🎉 Welcome Kit",
      html: htmlContent,
      attachments: [
        {
          filename: `welcome-${name}.pdf`,
          content: pdfBytes,
          contentType: "application/pdf",
        },
      ],
    });

    return { success: true, message: `Welcome kit sent to ${email}` };
  } catch (error) {
    console.error("Send Welcome Error:", error);
    return { success: false, error: error.message };
  }
}
