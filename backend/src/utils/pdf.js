const PDFDocument = require('pdfkit');
function generateInvoiceBuffer({ booking, seats }) {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument();
    const bufs = [];
    doc.on('data', d => bufs.push(d));
    doc.on('end', () => resolve(Buffer.concat(bufs)));
    doc.fontSize(20).text('Invoice', { align: 'center' });
    doc.moveDown();
    doc.fontSize(12).text(`Booking ID: ${booking.id}`);
    doc.text(`Passenger: ${booking.passengerName}`);
    doc.text(`Amount: ₹${booking.totalAmount}`);
    doc.moveDown();
    doc.text('Seats:');
    seats.forEach(s => doc.text(` - ${s.seatNumber}: ₹${s.price}`));
    doc.end();
  });
}
module.exports = { generateInvoiceBuffer };
