const PDFDocument = require('pdfkit');

const generateTicketPDF = (ticket, user, event) => {
    return new Promise((resolve, reject) => {
        const doc = new PDFDocument();
        let buffers = [];

        doc.on('data', buffers.push.bind(buffers));
        doc.on('end', () => {
            let pdfData = Buffer.concat(buffers);
            resolve(pdfData);
        });

        // Design the ticket
        doc.fontSize(25).text('Event Ticket', 100, 50);

        doc.fontSize(16).text(`Event: ${event.title}`, 100, 100);
        doc.text(`Date: ${new Date(event.date).toLocaleString()}`, 100, 130);
        doc.text(`Venue: ${event.venue}`, 100, 160);

        doc.text(`Attendee: ${user.username}`, 100, 200);
        doc.text(`Email: ${user.email}`, 100, 230);

        doc.fontSize(12).text(`Ticket ID: ${ticket.id}`, 100, 300);

        doc.end();
    });
};

module.exports = { generateTicketPDF };
