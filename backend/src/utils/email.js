const sgMail = require('@sendgrid/mail');
sgMail.setApiKey(process.env.SENDGRID_API_KEY);

async function sendEmailWithAttachment({ to, subject, text, attachment, filename }) {
  const msg = {
    to,
    from: process.env.FROM_EMAIL,
    subject,
    text,
    attachments: [
      {
        content: attachment.toString('base64'),
        filename,
        type: 'application/pdf',
        disposition: 'attachment'
      }
    ]
  };
  return sgMail.send(msg);
}

module.exports = { sendEmailWithAttachment };
