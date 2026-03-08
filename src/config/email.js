const nodemailer = require('nodemailer');
const env = require('./env');
const logger = require('./logger');

const transporter = nodemailer.createTransport({
  host: env.EMAIL_HOST,
  port: env.EMAIL_PORT,
  secure: env.EMAIL_PORT === 465,
  auth: {
    user: env.EMAIL_USER,
    pass: env.EMAIL_PASS,
  },
});

const verifyEmailConnection = async () => {
  try {
    await transporter.verify();
    logger.info('✅ Email service connected');
  } catch (error) {
    logger.error('❌ Email service connection failed:', error.message);
  }
};

const sendEmail = async ({ to, subject, html }) => {
  try {
    const info = await transporter.sendMail({
      from: `"${env.EMAIL_FROM_NAME}" <${env.EMAIL_FROM_ADDRESS}>`,
      to,
      subject,
      html,
    });
    logger.info(`📧 Email sent to ${to}`);
    return info;
  } catch (error) {
    logger.error(`❌ Failed to send email to ${to}:`, error.message);
    throw error;
  }
};

module.exports = { transporter, verifyEmailConnection, sendEmail };
