import nodemailer from 'nodemailer';

// Create transporter
const createTransporter = () => {
  return nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS // App password for Gmail
    }
  });
};

// Send email function
export const sendEmail = async ({ to, subject, html, text }) => {
  try {
    const transporter = createTransporter();
    
    const mailOptions = {
      from: `"Jayakody Property" <${process.env.EMAIL_USER}>`,
      to,
      subject,
      html,
      text: text || html.replace(/<[^>]*>/g, '') // Strip HTML for text version
    };

    const info = await transporter.sendMail(mailOptions);
    console.log('Email sent:', info.messageId);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error('Email send error:', error);
    throw error;
  }
};

// Email templates
export const emailTemplates = {
  // Welcome email for new users
  welcomeEmail: (name) => `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: #003B28; color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
        .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
        .button { display: inline-block; background: #E7BC2F; color: #003B28; padding: 12px 30px; text-decoration: none; border-radius: 5px; font-weight: bold; margin: 20px 0; }
        .footer { text-align: center; margin-top: 20px; color: #666; font-size: 12px; }
        .logo { font-size: 28px; font-weight: bold; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <div class="logo">🏠 JAYAKODY PROPERTY</div>
          <p>Welcome to Your Dream Home Journey!</p>
        </div>
        <div class="content">
          <h2>Hello ${name}! 👋</h2>
          <p>Thank you for registering with Jayakody Property. We're excited to help you find your perfect property in Sri Lanka!</p>
          
          <p><strong>With your account, you can now:</strong></p>
          <ul>
            <li>✉️ Send inquiries to property owners</li>
            <li>📅 Book property viewing appointments</li>
            <li>💾 Save your favorite properties</li>
            <li>🔔 Get notified about new listings</li>
          </ul>
          
          <center>
            <a href="${process.env.CLIENT_URL}/listings" class="button">Browse Properties</a>
          </center>
          
          <p>If you have any questions, feel free to contact us!</p>
          
          <p>Best regards,<br><strong>Jayakody Property Team</strong></p>
        </div>
        <div class="footer">
          <p>© ${new Date().getFullYear()} Jayakody Property. All rights reserved.</p>
          <p>📍 Sri Lanka | 📞 +94 77 123 4567</p>
        </div>
      </div>
    </body>
    </html>
  `,

  // Inquiry confirmation email
  inquiryConfirmation: (name, propertyTitle, propertyCode, inquiryCategory) => `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: #003B28; color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
        .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
        .info-box { background: white; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #E7BC2F; }
        .footer { text-align: center; margin-top: 20px; color: #666; font-size: 12px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>✉️ Inquiry Sent!</h1>
        </div>
        <div class="content">
          <h2>Hello ${name},</h2>
          <p>Your inquiry has been successfully sent. Our team will review and respond within 24-48 hours.</p>
          
          <div class="info-box">
            <h3>📋 Inquiry Details</h3>
            <p><strong>Property:</strong> ${propertyTitle}</p>
            <p><strong>Property Code:</strong> ${propertyCode}</p>
            <p><strong>Category:</strong> ${inquiryCategory}</p>
            <p><strong>Date:</strong> ${new Date().toLocaleDateString('en-LK', { dateStyle: 'full' })}</p>
          </div>
          
          <p>We appreciate your interest in our properties!</p>
          
          <p>Best regards,<br><strong>Jayakody Property Team</strong></p>
        </div>
        <div class="footer">
          <p>© ${new Date().getFullYear()} Jayakody Property. All rights reserved.</p>
        </div>
      </div>
    </body>
    </html>
  `,

  // Inquiry notification to admin
  inquiryNotificationAdmin: (userName, userEmail, userPhone, propertyTitle, propertyCode, category, message) => `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: #003B28; color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
        .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
        .info-box { background: white; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #E7BC2F; }
        .button { display: inline-block; background: #E7BC2F; color: #003B28; padding: 12px 30px; text-decoration: none; border-radius: 5px; font-weight: bold; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>📩 New Property Inquiry</h1>
        </div>
        <div class="content">
          <h2>New Inquiry Received!</h2>
          
          <div class="info-box">
            <h3>👤 Customer Details</h3>
            <p><strong>Name:</strong> ${userName}</p>
            <p><strong>Email:</strong> ${userEmail}</p>
            <p><strong>Phone:</strong> ${userPhone || 'Not provided'}</p>
          </div>
          
          <div class="info-box">
            <h3>🏠 Property Details</h3>
            <p><strong>Property:</strong> ${propertyTitle}</p>
            <p><strong>Property Code:</strong> ${propertyCode}</p>
            <p><strong>Inquiry Category:</strong> ${category}</p>
          </div>
          
          <div class="info-box">
            <h3>💬 Message</h3>
            <p>${message}</p>
          </div>
          
          <center>
            <a href="${process.env.CLIENT_URL}/admin" class="button">View in Dashboard</a>
          </center>
        </div>
      </div>
    </body>
    </html>
  `,

  // Appointment confirmation email
  appointmentConfirmation: (name, propertyTitle, propertyCode, location, date, time, appointmentId) => `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: #003B28; color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
        .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
        .info-box { background: white; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #E7BC2F; }
        .highlight { background: #E7BC2F; color: #003B28; padding: 20px; border-radius: 8px; text-align: center; margin: 20px 0; }
        .footer { text-align: center; margin-top: 20px; color: #666; font-size: 12px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>📅 Appointment Confirmed!</h1>
        </div>
        <div class="content">
          <h2>Hello ${name},</h2>
          <p>Your property viewing appointment has been successfully booked!</p>
          
          <div class="highlight">
            <h2 style="margin: 0;">🗓️ ${date} at ${time}</h2>
          </div>
          
          <div class="info-box">
            <h3>📋 Appointment Details</h3>
            <p><strong>Appointment ID:</strong> #${appointmentId}</p>
            <p><strong>Property:</strong> ${propertyTitle}</p>
            <p><strong>Property Code:</strong> ${propertyCode}</p>
            <p><strong>📍 Location:</strong> ${location}</p>
            <p><strong>📅 Date:</strong> ${date}</p>
            <p><strong>⏰ Time:</strong> ${time}</p>
          </div>
          
          <p><strong>Important Notes:</strong></p>
          <ul>
            <li>Please arrive 5-10 minutes before your scheduled time</li>
            <li>Bring a valid ID for verification</li>
            <li>Our agent will meet you at the property location</li>
          </ul>
          
          <p>If you need to reschedule or cancel, please contact us at least 24 hours in advance.</p>
          
          <p>Best regards,<br><strong>Jayakody Property Team</strong></p>
        </div>
        <div class="footer">
          <p>© ${new Date().getFullYear()} Jayakody Property. All rights reserved.</p>
          <p>📞 +94 77 123 4567 | 📧 info@jayakodyproperty.lk</p>
        </div>
      </div>
    </body>
    </html>
  `,

  // Payment confirmation email
  paymentConfirmation: (name, amount, paymentMethod, appointmentId, transactionId) => `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: #10B981; color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
        .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
        .info-box { background: white; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #10B981; }
        .amount { font-size: 32px; font-weight: bold; color: #10B981; }
        .footer { text-align: center; margin-top: 20px; color: #666; font-size: 12px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>✅ Payment Successful!</h1>
        </div>
        <div class="content">
          <h2>Hello ${name},</h2>
          <p>Your payment has been successfully processed!</p>
          
          <div class="info-box" style="text-align: center;">
            <p>Amount Paid</p>
            <p class="amount">LKR ${amount.toLocaleString()}</p>
          </div>
          
          <div class="info-box">
            <h3>💳 Payment Details</h3>
            <p><strong>Transaction ID:</strong> ${transactionId}</p>
            <p><strong>Appointment ID:</strong> #${appointmentId}</p>
            <p><strong>Payment Method:</strong> ${paymentMethod}</p>
            <p><strong>Date:</strong> ${new Date().toLocaleDateString('en-LK', { dateStyle: 'full' })}</p>
            <p><strong>Status:</strong> ✅ Confirmed</p>
          </div>
          
          <p>Thank you for your payment. Your appointment is now confirmed!</p>
          
          <p>Best regards,<br><strong>Jayakody Property Team</strong></p>
        </div>
        <div class="footer">
          <p>© ${new Date().getFullYear()} Jayakody Property. All rights reserved.</p>
          <p>This is an automated receipt. Please keep it for your records.</p>
        </div>
      </div>
    </body>
    </html>
  `
};

export default { sendEmail, emailTemplates };

