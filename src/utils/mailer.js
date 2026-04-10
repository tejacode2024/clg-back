const nodemailer = require("nodemailer");
const { generateExcel } = require("./excel");

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: parseInt(process.env.SMTP_PORT || "587"),
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

async function sendDailyReport() {
  const today = new Date().toLocaleDateString("en-IN", {
    day: "2-digit", month: "short", year: "numeric",
  });

  const buffer = await generateExcel();

  await transporter.sendMail({
    from: `"ClgBites Reports" <${process.env.SMTP_USER}>`,
    to: process.env.REPORT_EMAIL,
    subject: `📊 ClgBites Daily Report — ${today}`,
    text: `Hi Admin,\n\nPlease find attached the daily orders report for ${today}.\n\n— ClgBites System`,
    attachments: [
      {
        filename: `clgbites-orders-${today.replace(/ /g, "-")}.xlsx`,
        content: buffer,
        contentType: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      },
    ],
  });

  console.log(`📧 Daily report sent for ${today}`);
}

module.exports = { sendDailyReport };
