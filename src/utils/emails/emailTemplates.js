const verificationEmailTemplate = ({ name, verifyUrl }) => ({
    subject: 'Verify your email address',
    html: `
      <!DOCTYPE html>
      <html>
      <body style="margin:0; padding:0; background:#f4f4f4; font-family:Arial,sans-serif;">
        <table width="100%" cellpadding="0" cellspacing="0">
          <tr>
            <td align="center" style="padding:40px 0;">
              <table width="600" cellpadding="0" cellspacing="0"
                style="background:#fff; border-radius:8px;
                       box-shadow:0 2px 8px rgba(0,0,0,0.1);">
  
                <tr>
                  <td style="background:#4F46E5; padding:30px; text-align:center;">
                    <h1 style="color:#fff; margin:0;">MyApp</h1>
                  </td>
                </tr>
  
                <tr>
                  <td style="padding:40px 30px;">
                    <h2 style="color:#1a1a1a; margin-top:0;">Hi ${name} 👋</h2>
                    <p style="color:#555; font-size:16px; line-height:1.6;">
                      Please verify your email by clicking the button below.
                      This link expires in <strong>24 hours</strong>.
                    </p>
                    <div style="text-align:center; margin:35px 0;">
                      <a href="${verifyUrl}"
                        style="background:#4F46E5; color:#fff; padding:14px 32px;
                               text-decoration:none; border-radius:6px;
                               font-size:16px; font-weight:bold;">
                        Verify Email Address
                      </a>
                    </div>
                    <p style="color:#888; font-size:14px;">
                      Or paste this link:<br/>
                      <a href="${verifyUrl}" style="color:#4F46E5;">${verifyUrl}</a>
                    </p>
                  </td>
                </tr>
  
                <tr>
                  <td style="background:#f9f9f9; padding:20px; text-align:center;
                             border-top:1px solid #eee;">
                    <p style="color:#aaa; font-size:12px; margin:0;">
                      © ${new Date().getFullYear()} MyApp. All rights reserved.
                    </p>
                  </td>
                </tr>
  
              </table>
            </td>
          </tr>
        </table>
      </body>
      </html>
    `,
  });
  
  const emailVerifiedTemplate = ({ name }) => ({
    subject: 'Email verified successfully ✅',
    html: `
      <!DOCTYPE html>
      <html>
      <body style="margin:0; padding:0; background:#f4f4f4; font-family:Arial,sans-serif;">
        <table width="100%" cellpadding="0" cellspacing="0">
          <tr>
            <td align="center" style="padding:40px 0;">
              <table width="600" cellpadding="0" cellspacing="0"
                style="background:#fff; border-radius:8px;
                       box-shadow:0 2px 8px rgba(0,0,0,0.1);">
                <tr>
                  <td style="background:#4F46E5; padding:30px; text-align:center;">
                    <h1 style="color:#fff; margin:0;">MyApp</h1>
                  </td>
                </tr>
                <tr>
                  <td style="padding:40px 30px; text-align:center;">
                    <div style="font-size:60px;">✅</div>
                    <h2 style="color:#1a1a1a;">Email Verified!</h2>
                    <p style="color:#555; font-size:16px;">
                      Hi ${name}, your email has been verified successfully.
                    </p>
                  </td>
                </tr>
                <tr>
                  <td style="background:#f9f9f9; padding:20px; text-align:center;
                             border-top:1px solid #eee;">
                    <p style="color:#aaa; font-size:12px; margin:0;">
                      © ${new Date().getFullYear()} MyApp. All rights reserved.
                    </p>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
        </table>
      </body>
      </html>
    `,
  });
  
  module.exports = { verificationEmailTemplate, emailVerifiedTemplate };