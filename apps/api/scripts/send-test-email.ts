import { config } from "dotenv";
config({ path: "C:/Users/OWNER/Documents/GitHub/achizzyfx-academy/apps/api/.env" });

console.log("MAILTRAP_API_TOKEN:", process.env.MAILTRAP_API_TOKEN ? "SET" : "NOT SET");
console.log("MAILTRAP_FROM_EMAIL:", process.env.MAILTRAP_FROM_EMAIL);
console.log("MAILTRAP_FROM_NAME:", process.env.MAILTRAP_FROM_NAME);

import { sendOtpEmail } from "../src/email.js";

async function sendTestEmail() {
  const to = "umarg761@gmail.com";
  
  console.log(`Sending test email to ${to}...`);
  
  try {
    const result = await sendOtpEmail(to, "123456", "REGISTER");
    
    if (result) {
      console.log("✅ Test email sent successfully!");
      console.log("Check https://mailtrap.io/sending/email_logs for the email log.");
    } else {
      console.error("❌ Failed to send email");
    }
  } catch (error) {
    console.error("❌ Error sending email:", error);
  }
}

sendTestEmail();