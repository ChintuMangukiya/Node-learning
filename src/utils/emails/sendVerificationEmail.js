const { sendEmail } = require('../../config/email');
const { verificationEmailTemplate, emailVerifiedTemplate } = require('./emailTemplates');
const env = require('../../config/env');

const sendVerificationEmail = async ({ name, email, token }) => {
  const verifyUrl = `${env.APP_URL}/api/v1/auth/verify-email/${token}`;
  const { subject, html } = verificationEmailTemplate({ name, verifyUrl });
  await sendEmail({ to: email, subject, html });
};

const sendEmailVerifiedConfirmation = async ({ name, email }) => {
  const { subject, html } = emailVerifiedTemplate({ name });
  await sendEmail({ to: email, subject, html });
};

module.exports = { sendVerificationEmail, sendEmailVerifiedConfirmation };