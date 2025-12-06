const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'mailhog',
    port: process.env.SMTP_PORT || 1025,
    secure: false,
    ignoreTLS: true
});

const getEmailTemplate = (title, bodyContent) => `
<!DOCTYPE html>
<html>
<head>
    <style>
        body { margin: 0; padding: 0; font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; background-color: #f0f4f8; }
        .container { max-width: 600px; margin: 40px auto; background: #ffffff; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 15px rgba(0,0,0,0.1); }
        .header { background: linear-gradient(135deg, #4285F4, #EA4335); padding: 40px; text-align: center; color: white; }
        .header h1 { margin: 0; font-size: 28px; font-weight: 300; letter-spacing: 1px; }
        .content { padding: 40px; color: #333333; line-height: 1.6; }
        .footer { background-color: #f9fafb; padding: 20px; text-align: center; font-size: 12px; color: #888888; }
        .btn { display: inline-block; padding: 12px 24px; background: #4285F4; color: white; text-decoration: none; border-radius: 50px; font-weight: bold; margin-top: 20px; }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>DevOps Platform</h1>
        </div>
        <div class="content">
            <h2>${title}</h2>
            ${bodyContent}
        </div>
        <div class="footer">
            &copy; 2024 DevOps Team. All rights reserved.
        </div>
    </div>
</body>
</html>
`;

const sendWelcomeEmail = async (email, username) => {
    try {
        const htmlContent = getEmailTemplate(
            `Welcome, ${username}!`,
            `<p>We are thrilled to have you join our platform. Explore events, register for conferences, and manage your tickets all in one place.</p>
         <p>Get started by logging in to your dashboard.</p>`
        );

        const info = await transporter.sendMail({
            from: '"DevOps Team" <no-reply@devops.local>',
            to: email,
            subject: "Welcome to DevOps Platform",
            text: `Welcome ${username}! We are glad to have you.`,
            html: htmlContent
        });
        console.log("Message sent: %s", info.messageId);
        return info;
    } catch (error) {
        console.error("Error sending email: ", error);
    }
};

const sendTicketEmail = async (email, username, event, pdfBuffer) => {
    try {
        const htmlContent = getEmailTemplate(
            `Your Ticket: ${event.title}`,
            `<p>Hi <b>${username}</b>,</p>
           <p>You are successfully registered for <b>${event.title}</b>.</p>
           <p>
             <strong>Date:</strong> ${new Date(event.date).toLocaleString()}<br>
             <strong>Venue:</strong> ${event.venue}
           </p>
           <p>Please find your ticket attached to this email. Present it at the venue for entry.</p>
           <div style="text-align: center;">
             <!-- Placeholder for a button if we had a real link -->
             <span style="color: #4285F4; font-weight: bold;">See you there!</span>
           </div>`
        );

        const info = await transporter.sendMail({
            from: '"DevOps Team" <no-reply@devops.local>',
            to: email,
            subject: `Ticket: ${event.title}`,
            text: `Your ticket for ${event.title} is attached.`,
            html: htmlContent,
            attachments: [
                {
                    filename: `ticket-${event.id}.pdf`,
                    content: pdfBuffer
                }
            ]
        });
        console.log("Ticket email sent: %s", info.messageId);
        return info;
    } catch (error) {
        console.error("Error sending ticket email: ", error);
    }
};

module.exports = { sendWelcomeEmail, sendTicketEmail };
