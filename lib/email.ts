import { Resend } from 'resend';

function getResend() {
  return new Resend(process.env.RESEND_API_KEY ?? 'placeholder');
}
const FROM = process.env.EMAIL_FROM ?? 'SellMax <noreply@sellmax.in>';

export async function sendWelcomeEmail(to: string, name: string) {
  return getResend().emails.send({
    from: FROM, to,
    subject: 'Welcome to GrowthMark! 🚀',
    html: `
      <div style="font-family:Inter,sans-serif;max-width:560px;margin:0 auto;padding:32px;">
        <h2 style="color:#0EA5E9;">Welcome, ${name}!</h2>
        <p>Your account is ready. Complete your business profile to get your website and first creatives.</p>
        <a href="${process.env.NEXT_PUBLIC_APP_URL}/onboarding"
           style="display:inline-block;background:#0EA5E9;color:#fff;padding:12px 24px;border-radius:8px;text-decoration:none;font-weight:600;">
          Complete Setup
        </a>
        <p style="color:#64748B;font-size:14px;margin-top:24px;">Questions? Reply to this email or WhatsApp us.</p>
      </div>
    `,
  });
}

export async function sendCreativeReadyEmail(to: string, name: string, count: number) {
  return getResend().emails.send({
    from: FROM, to,
    subject: `${count} new creative${count > 1 ? 's' : ''} ready for your approval`,
    html: `
      <div style="font-family:Inter,sans-serif;max-width:560px;margin:0 auto;padding:32px;">
        <h2 style="color:#0EA5E9;">Your creatives are ready!</h2>
        <p>Hi ${name}, we've prepared ${count} new creative${count > 1 ? 's' : ''} for your business. Review and approve them on your dashboard.</p>
        <a href="${process.env.NEXT_PUBLIC_APP_URL}/dashboard/creatives"
           style="display:inline-block;background:#0EA5E9;color:#fff;padding:12px 24px;border-radius:8px;text-decoration:none;font-weight:600;">
          Review Creatives
        </a>
      </div>
    `,
  });
}

export async function sendNewLeadEmail(to: string, businessName: string, leadName: string, source: string) {
  return getResend().emails.send({
    from: FROM, to,
    subject: `New enquiry from ${leadName}`,
    html: `
      <div style="font-family:Inter,sans-serif;max-width:560px;margin:0 auto;padding:32px;">
        <h2 style="color:#059669;">New Lead for ${businessName}!</h2>
        <p><strong>${leadName}</strong> submitted an enquiry via ${source}.</p>
        <a href="${process.env.NEXT_PUBLIC_APP_URL}/dashboard/leads"
           style="display:inline-block;background:#059669;color:#fff;padding:12px 24px;border-radius:8px;text-decoration:none;font-weight:600;">
          View Lead
        </a>
      </div>
    `,
  });
}

export async function sendSubscriptionConfirmEmail(to: string, name: string, plan: string, amount: string) {
  return getResend().emails.send({
    from: FROM, to,
    subject: `Subscription activated — ${plan} Plan`,
    html: `
      <div style="font-family:Inter,sans-serif;max-width:560px;margin:0 auto;padding:32px;">
        <h2 style="color:#0EA5E9;">Payment confirmed ✓</h2>
        <p>Hi ${name}, your <strong>${plan} Plan</strong> (${amount}/month) is now active.</p>
        <a href="${process.env.NEXT_PUBLIC_APP_URL}/dashboard"
           style="display:inline-block;background:#0EA5E9;color:#fff;padding:12px 24px;border-radius:8px;text-decoration:none;font-weight:600;">
          Go to Dashboard
        </a>
      </div>
    `,
  });
}

export async function sendPasswordResetEmail(to: string, name: string, resetUrl: string) {
  return getResend().emails.send({
    from: FROM, to,
    subject: 'Reset your GrowthMark password',
    html: `
      <div style="font-family:Inter,sans-serif;max-width:560px;margin:0 auto;padding:32px;">
        <h2 style="color:#0EA5E9;">Reset your password</h2>
        <p>Hi ${name}, we received a request to reset your GrowthMark password.</p>
        <p>Click the button below — this link expires in <strong>1 hour</strong>.</p>
        <a href="${resetUrl}"
           style="display:inline-block;background:#0EA5E9;color:#fff;padding:12px 24px;border-radius:8px;text-decoration:none;font-weight:600;margin:16px 0;">
          Reset Password
        </a>
        <p style="color:#64748B;font-size:13px;margin-top:20px;">
          If you didn't request this, ignore this email — your password won't change.
        </p>
        <p style="color:#94a3b8;font-size:12px;margin-top:8px;word-break:break-all;">
          Link: ${resetUrl}
        </p>
      </div>
    `,
  });
}

export async function sendClientInviteEmail(
  to: string,
  name: string,
  businessName: string,
  siteUrl: string,
  tempPassword: string,
) {
  const loginUrl = `${process.env.NEXT_PUBLIC_APP_URL}/login`;
  return getResend().emails.send({
    from: FROM, to,
    subject: `Your GrowthMark website is ready — ${businessName}`,
    html: `
      <div style="font-family:Inter,sans-serif;max-width:560px;margin:0 auto;padding:32px;">
        <div style="background:linear-gradient(135deg,#0EA5E9,#0284C7);border-radius:16px;padding:32px;text-align:center;margin-bottom:28px;">
          <div style="font-size:48px;margin-bottom:12px;">🚀</div>
          <h2 style="color:#fff;margin:0 0 8px;">Your website draft is ready!</h2>
          <p style="color:rgba(255,255,255,0.85);margin:0;font-size:15px;">${businessName}</p>
        </div>
        <p style="color:#334155;font-size:16px;line-height:1.7;">Hi <strong>${name}</strong>, your GrowthMark account and website have been set up. Log in to review your website, add products, and go live.</p>
        <div style="background:#f8fafc;border-radius:12px;padding:20px;margin:24px 0;border:1px solid #e2e8f0;">
          <div style="font-size:13px;color:#64748b;font-weight:600;margin-bottom:12px;">Your Login Details</div>
          <div style="margin-bottom:8px;"><span style="font-size:13px;color:#94a3b8;text-transform:uppercase;letter-spacing:0.5px;">Email</span><br/><strong style="color:#0f172a;">${to}</strong></div>
          <div><span style="font-size:13px;color:#94a3b8;text-transform:uppercase;letter-spacing:0.5px;">Temporary Password</span><br/><strong style="color:#0EA5E9;font-family:monospace;font-size:16px;letter-spacing:1px;">${tempPassword}</strong></div>
        </div>
        <p style="color:#ef4444;font-size:13px;font-weight:600;">⚠️ Please change your password after first login.</p>
        <div style="display:flex;gap:12px;margin-top:28px;flex-wrap:wrap;">
          <a href="${loginUrl}" style="display:inline-block;background:#0EA5E9;color:#fff;padding:12px 24px;border-radius:10px;text-decoration:none;font-weight:700;font-size:15px;">Log In to Dashboard →</a>
          <a href="${siteUrl}" style="display:inline-block;background:#f1f5f9;color:#334155;padding:12px 24px;border-radius:10px;text-decoration:none;font-weight:600;font-size:15px;">Preview Your Website</a>
        </div>
        <p style="color:#94a3b8;font-size:13px;margin-top:28px;">Questions? Reply to this email or WhatsApp us.</p>
      </div>
    `,
  });
}

export async function sendWebsiteLiveEmail(
  to: string,
  businessName: string,
  siteUrl: string,
) {
  return getResend().emails.send({
    from: FROM, to,
    subject: `🎉 Your website is live — ${businessName}`,
    html: `
      <div style="font-family:Inter,sans-serif;max-width:560px;margin:0 auto;padding:32px;">
        <div style="background:linear-gradient(135deg,#0EA5E9,#0284C7);border-radius:16px;padding:32px;text-align:center;margin-bottom:28px;">
          <div style="font-size:48px;margin-bottom:12px;">🌐</div>
          <h2 style="color:#fff;margin:0 0 8px;">Your website is live!</h2>
          <p style="color:rgba(255,255,255,0.85);margin:0;font-size:15px;">${businessName}</p>
        </div>
        <p style="color:#334155;font-size:16px;line-height:1.7;">
          Congratulations! Your business website is now published and visible to the world.
          Customers can find you, explore your products, and contact you directly.
        </p>
        <div style="background:#f8fafc;border-radius:12px;padding:20px;margin:24px 0;text-align:center;">
          <div style="font-size:13px;color:#64748b;margin-bottom:8px;text-transform:uppercase;letter-spacing:1px;font-weight:600;">Your website URL</div>
          <a href="${siteUrl}" style="font-size:18px;font-weight:700;color:#0EA5E9;word-break:break-all;">${siteUrl}</a>
        </div>
        <a href="${siteUrl}"
           style="display:inline-block;background:#0EA5E9;color:#fff;padding:14px 28px;border-radius:10px;text-decoration:none;font-weight:700;font-size:16px;">
          View Your Website →
        </a>
        <div style="margin-top:28px;padding-top:20px;border-top:1px solid #f1f5f9;">
          <p style="color:#64748b;font-size:14px;font-weight:600;margin:0 0 12px;">What's next?</p>
          <ul style="color:#475569;font-size:14px;line-height:2;margin:0;padding-left:20px;">
            <li>Share your website link on WhatsApp and social media</li>
            <li>Add a custom domain in your dashboard settings</li>
            <li>Keep your products and contact info up to date</li>
          </ul>
        </div>
        <p style="color:#94a3b8;font-size:13px;margin-top:24px;">
          Powered by <a href="${process.env.NEXT_PUBLIC_APP_URL}" style="color:#0EA5E9;">GrowthMark</a>
        </p>
      </div>
    `,
  });
}

export async function sendMonthlyReportEmail(
  to: string,
  name: string,
  reportUrl: string,
  month: string,
  stats?: { websiteVisits: number; totalLeads: number; creativesPublished: number; adSpend: number; adLeads: number }
) {
  const statsHtml = stats ? `
    <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:12px;margin:24px 0;">
      <div style="background:#f8fafc;border-radius:10px;padding:16px;text-align:center;">
        <div style="font-size:28px;font-weight:800;color:#0f172a;">${stats.totalLeads}</div>
        <div style="font-size:12px;color:#64748b;margin-top:4px;">Total Leads</div>
      </div>
      <div style="background:#f8fafc;border-radius:10px;padding:16px;text-align:center;">
        <div style="font-size:28px;font-weight:800;color:#0f172a;">${stats.websiteVisits}</div>
        <div style="font-size:12px;color:#64748b;margin-top:4px;">Website Visits</div>
      </div>
      <div style="background:#f8fafc;border-radius:10px;padding:16px;text-align:center;">
        <div style="font-size:28px;font-weight:800;color:#0f172a;">₹${(stats.adSpend / 100).toLocaleString('en-IN')}</div>
        <div style="font-size:12px;color:#64748b;margin-top:4px;">Ad Spend</div>
      </div>
      <div style="background:#f8fafc;border-radius:10px;padding:16px;text-align:center;">
        <div style="font-size:28px;font-weight:800;color:#0f172a;">${stats.adLeads}</div>
        <div style="font-size:12px;color:#64748b;margin-top:4px;">Ad Leads</div>
      </div>
      <div style="background:#f8fafc;border-radius:10px;padding:16px;text-align:center;">
        <div style="font-size:28px;font-weight:800;color:#0f172a;">${stats.creativesPublished}</div>
        <div style="font-size:12px;color:#64748b;margin-top:4px;">Creatives Published</div>
      </div>
    </div>` : '';

  return getResend().emails.send({
    from: FROM, to,
    subject: `Your GrowthMark Monthly Report — ${month}`,
    html: `
      <div style="font-family:Inter,sans-serif;max-width:560px;margin:0 auto;padding:32px;">
        <h2 style="color:#0EA5E9;">${month} Performance Report</h2>
        <p>Hi ${name}, here's your marketing performance summary for ${month}.</p>
        ${statsHtml}
        <a href="${reportUrl}"
           style="display:inline-block;background:#0EA5E9;color:#fff;padding:12px 24px;border-radius:8px;text-decoration:none;font-weight:600;">
          View Full Dashboard
        </a>
        <p style="color:#64748B;font-size:13px;margin-top:20px;">Questions? Reply to this email or WhatsApp your account manager.</p>
      </div>
    `,
  });
}

export async function sendNewBookingEmail(
  to: string,
  businessName: string,
  customerName: string,
  customerPhone: string,
  service: string | null,
  date: string,
  timeSlot: string,
) {
  return getResend().emails.send({
    from: FROM, to,
    subject: `New booking from ${customerName}`,
    html: `
      <div style="font-family:Inter,sans-serif;max-width:560px;margin:0 auto;padding:32px;">
        <div style="background:linear-gradient(135deg,#059669,#047857);border-radius:16px;padding:28px;text-align:center;margin-bottom:28px;">
          <div style="font-size:40px;margin-bottom:10px;">📅</div>
          <h2 style="color:#fff;margin:0 0 6px;font-size:20px;">New Appointment Booked!</h2>
          <p style="color:rgba(255,255,255,0.85);margin:0;font-size:14px;">${businessName}</p>
        </div>
        <div style="background:#f8fafc;border-radius:12px;padding:20px;border:1px solid #e2e8f0;margin-bottom:20px;">
          <div style="margin-bottom:12px;">
            <div style="font-size:11px;color:#94a3b8;text-transform:uppercase;letter-spacing:0.5px;font-weight:600;">Customer</div>
            <div style="font-size:16px;font-weight:700;color:#0f172a;">${customerName}</div>
            <div style="font-size:14px;color:#64748b;margin-top:2px;">${customerPhone}</div>
          </div>
          ${service ? `<div style="margin-bottom:12px;">
            <div style="font-size:11px;color:#94a3b8;text-transform:uppercase;letter-spacing:0.5px;font-weight:600;">Service</div>
            <div style="font-size:15px;font-weight:600;color:#0f172a;">${service}</div>
          </div>` : ''}
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;">
            <div>
              <div style="font-size:11px;color:#94a3b8;text-transform:uppercase;letter-spacing:0.5px;font-weight:600;">Date</div>
              <div style="font-size:15px;font-weight:700;color:#059669;">${date}</div>
            </div>
            <div>
              <div style="font-size:11px;color:#94a3b8;text-transform:uppercase;letter-spacing:0.5px;font-weight:600;">Time</div>
              <div style="font-size:15px;font-weight:700;color:#059669;">${timeSlot}</div>
            </div>
          </div>
        </div>
        <a href="${process.env.NEXT_PUBLIC_APP_URL}/dashboard/bookings"
           style="display:inline-block;background:#059669;color:#fff;padding:12px 24px;border-radius:10px;text-decoration:none;font-weight:700;font-size:15px;">
          View All Bookings →
        </a>
        <p style="color:#94a3b8;font-size:13px;margin-top:20px;">Call the customer to confirm: <strong>${customerPhone}</strong></p>
      </div>
    `,
  });
}

export async function sendWeeklyDigestEmail(
  to: string,
  businessName: string,
  weekLabel: string,
  stats: {
    websiteVisits: number;
    newLeads: number;
    bookings: number;
    creativesApproved: number;
    activeCampaigns: number;
  },
) {
  const appUrl = process.env.NEXT_PUBLIC_APP_URL;
  const metric = (label: string, value: number, color: string) => `
    <div style="background:#f8fafc;border-radius:12px;padding:16px;text-align:center;border:1px solid #e2e8f0;">
      <div style="font-size:28px;font-weight:900;color:${color};">${value}</div>
      <div style="font-size:11px;color:#64748b;margin-top:4px;font-weight:600;text-transform:uppercase;letter-spacing:0.4px;">${label}</div>
    </div>`;

  return getResend().emails.send({
    from: FROM, to,
    subject: `Your week at a glance — ${businessName}`,
    html: `
      <div style="font-family:Inter,sans-serif;max-width:560px;margin:0 auto;padding:32px;">
        <div style="margin-bottom:24px;">
          <h2 style="color:#0f172a;margin:0 0 4px;font-size:22px;">Weekly Digest 📊</h2>
          <p style="color:#64748b;margin:0;font-size:14px;">${businessName} · ${weekLabel}</p>
        </div>
        <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin-bottom:24px;">
          ${metric('Website Visits', stats.websiteVisits, '#0EA5E9')}
          ${metric('New Leads', stats.newLeads, '#8B5CF6')}
          ${metric('Bookings', stats.bookings, '#059669')}
          ${metric('Creatives', stats.creativesApproved, '#F59E0B')}
          ${metric('Campaigns', stats.activeCampaigns, '#EC4899')}
        </div>
        <a href="${appUrl}/dashboard"
           style="display:inline-block;background:#0EA5E9;color:#fff;padding:12px 24px;border-radius:10px;text-decoration:none;font-weight:700;font-size:15px;">
          Go to Dashboard →
        </a>
        <p style="color:#94a3b8;font-size:12px;margin-top:24px;">
          You're getting this every Monday. <a href="${appUrl}/dashboard/settings" style="color:#0EA5E9;">Manage notifications</a>
        </p>
      </div>
    `,
  });
}

export async function sendLeadFollowUpReminderEmail(
  to: string,
  businessName: string,
  leads: Array<{ name: string; phone: string; source: string; hoursAgo: number }>,
) {
  const appUrl = process.env.NEXT_PUBLIC_APP_URL;
  const rows = leads.map(l => `
    <tr>
      <td style="padding:10px 12px;font-weight:600;color:#0f172a;">${l.name}</td>
      <td style="padding:10px 12px;color:#64748b;">${l.phone}</td>
      <td style="padding:10px 12px;color:#64748b;text-transform:capitalize;">${l.source.replace(/_/g, ' ').toLowerCase()}</td>
      <td style="padding:10px 12px;color:#ef4444;font-weight:600;">${l.hoursAgo}h ago</td>
    </tr>`).join('');

  return getResend().emails.send({
    from: FROM, to,
    subject: `⏰ ${leads.length} lead${leads.length > 1 ? 's' : ''} waiting for follow-up — ${businessName}`,
    html: `
      <div style="font-family:Inter,sans-serif;max-width:560px;margin:0 auto;padding:32px;">
        <div style="background:#FEF3C7;border:1px solid #FDE68A;border-radius:12px;padding:20px;margin-bottom:24px;">
          <div style="font-size:28px;margin-bottom:8px;">⏰</div>
          <h2 style="color:#92400E;margin:0 0 4px;font-size:18px;">Don't lose these leads!</h2>
          <p style="color:#78350F;margin:0;font-size:14px;">
            ${leads.length} enquir${leads.length > 1 ? 'ies' : 'y'} from ${businessName} ${leads.length > 1 ? 'have' : 'has'} been waiting over 24 hours for a response.
            Quick follow-up dramatically increases conversion rates.
          </p>
        </div>
        <table style="width:100%;border-collapse:collapse;border:1px solid #e2e8f0;border-radius:10px;overflow:hidden;">
          <thead>
            <tr style="background:#f8fafc;">
              <th style="padding:10px 12px;text-align:left;font-size:11px;color:#94a3b8;font-weight:700;text-transform:uppercase;letter-spacing:0.5px;">Name</th>
              <th style="padding:10px 12px;text-align:left;font-size:11px;color:#94a3b8;font-weight:700;text-transform:uppercase;letter-spacing:0.5px;">Phone</th>
              <th style="padding:10px 12px;text-align:left;font-size:11px;color:#94a3b8;font-weight:700;text-transform:uppercase;letter-spacing:0.5px;">Source</th>
              <th style="padding:10px 12px;text-align:left;font-size:11px;color:#94a3b8;font-weight:700;text-transform:uppercase;letter-spacing:0.5px;">Waiting</th>
            </tr>
          </thead>
          <tbody>${rows}</tbody>
        </table>
        <a href="${appUrl}/dashboard/leads"
           style="display:inline-block;margin-top:24px;background:#F59E0B;color:#fff;padding:12px 24px;border-radius:10px;text-decoration:none;font-weight:700;font-size:15px;">
          Follow Up Now →
        </a>
        <p style="color:#94a3b8;font-size:12px;margin-top:20px;">
          Responding within 1 hour increases lead conversion by up to 7x.
        </p>
      </div>
    `,
  });
}

export async function sendReviewNudgeEmail(
  to: string,
  businessName: string,
  customerName: string,
  customerPhone: string,
  googleMapsUrl: string | null,
) {
  const appUrl  = process.env.NEXT_PUBLIC_APP_URL;
  const waText  = encodeURIComponent(
    `Hi ${customerName}! Thank you for visiting ${businessName}. We hope you had a great experience! 😊\n\nIf you're happy with our service, could you spare 2 minutes to leave us a Google review? It really helps small businesses like ours grow. 🙏\n\n${googleMapsUrl ?? 'Please search for us on Google Maps'}\n\nThank you so much! 🌟`
  );
  const waLink  = `https://wa.me/${customerPhone.replace(/\D/g, '')}?text=${waText}`;

  return getResend().emails.send({
    from: FROM, to,
    subject: `Ask ${customerName} for a Google review ⭐`,
    html: `
      <div style="font-family:Inter,sans-serif;max-width:560px;margin:0 auto;padding:32px;">
        <div style="background:linear-gradient(135deg,#F59E0B,#D97706);border-radius:16px;padding:28px;text-align:center;margin-bottom:24px;">
          <div style="font-size:40px;margin-bottom:10px;">⭐</div>
          <h2 style="color:#fff;margin:0 0 6px;font-size:20px;">Appointment Completed!</h2>
          <p style="color:rgba(255,255,255,0.9);margin:0;font-size:14px;">Now's the perfect time to ask for a review</p>
        </div>
        <p style="color:#334155;font-size:16px;line-height:1.7;">
          <strong>${customerName}</strong>'s appointment is complete. Happy customers are your best marketing — ask them to leave a review while the experience is fresh!
        </p>
        <div style="background:#f8fafc;border-radius:12px;padding:20px;margin:20px 0;border:1px solid #e2e8f0;">
          <div style="font-size:12px;color:#94a3b8;font-weight:700;text-transform:uppercase;letter-spacing:0.5px;margin-bottom:12px;">Sample WhatsApp Message</div>
          <div style="font-size:14px;color:#334155;line-height:1.8;white-space:pre-line;background:#fff;padding:12px;border-radius:8px;border:1px solid #e2e8f0;">Hi ${customerName}! Thank you for visiting ${businessName}. We hope you had a great experience! 😊

If you're happy with our service, could you spare 2 minutes to leave us a Google review? It really helps small businesses like ours grow. 🙏

${googleMapsUrl ?? '[your Google Maps link]'}

Thank you so much! 🌟</div>
        </div>
        <a href="${waLink}"
           style="display:inline-block;background:#25D366;color:#fff;padding:12px 24px;border-radius:10px;text-decoration:none;font-weight:700;font-size:15px;margin-right:12px;">
          📱 Send on WhatsApp
        </a>
        <a href="${appUrl}/dashboard/settings"
           style="display:inline-block;background:#f1f5f9;color:#334155;padding:12px 24px;border-radius:10px;text-decoration:none;font-weight:600;font-size:14px;margin-top:8px;">
          Add Google Maps Link
        </a>
        <p style="color:#94a3b8;font-size:12px;margin-top:24px;">
          Businesses with 10+ Google reviews get 3x more calls from new customers.
        </p>
      </div>
    `,
  });
}

export async function sendOrderConfirmationEmail(
  to: string,
  businessName: string,
  orderNumber: string,
  customerName: string,
  customerPhone: string,
  totalPaise: number,
) {
  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? 'https://app.growthmark.in';
  const totalStr = `₹${(totalPaise / 100).toLocaleString('en-IN')}`;
  await getResend().emails.send({
    from:    FROM,
    to,
    subject: `🛒 New Order ${orderNumber} — ${businessName}`,
    html: `
      <div style="font-family:sans-serif;max-width:600px;margin:0 auto;padding:32px;background:#fff;border-radius:12px;">
        <div style="background:linear-gradient(135deg,#16A34A,#15803D);border-radius:10px;padding:24px;text-align:center;margin-bottom:28px;">
          <div style="font-size:40px;margin-bottom:8px;">🛒</div>
          <h1 style="color:#fff;margin:0;font-size:22px;">New Order Received!</h1>
          <p style="color:#bbf7d0;margin:8px 0 0;font-size:14px;">${businessName}</p>
        </div>
        <div style="background:#f0fdf4;border:1px solid #bbf7d0;border-radius:8px;padding:20px;margin-bottom:20px;">
          <div style="display:flex;justify-content:space-between;margin-bottom:8px;">
            <span style="color:#166534;font-weight:700;">Order No.</span>
            <span style="font-weight:800;color:#15803D;">${orderNumber}</span>
          </div>
          <div style="display:flex;justify-content:space-between;margin-bottom:8px;">
            <span style="color:#166534;font-weight:700;">Customer</span>
            <span style="font-weight:600;">${customerName}</span>
          </div>
          <div style="display:flex;justify-content:space-between;margin-bottom:8px;">
            <span style="color:#166534;font-weight:700;">Phone</span>
            <span style="font-weight:600;">${customerPhone}</span>
          </div>
          <div style="display:flex;justify-content:space-between;border-top:1px solid #bbf7d0;padding-top:12px;margin-top:4px;">
            <span style="color:#166534;font-weight:700;">Total</span>
            <span style="font-weight:800;font-size:20px;color:#15803D;">${totalStr}</span>
          </div>
        </div>
        <a href="${appUrl}/dashboard/orders"
           style="display:block;text-align:center;background:#16A34A;color:#fff;padding:14px;border-radius:10px;text-decoration:none;font-weight:700;font-size:15px;">
          View Order in Dashboard →
        </a>
        <p style="color:#94a3b8;font-size:12px;margin-top:20px;text-align:center;">
          Log in to confirm and fulfil this order.
        </p>
      </div>
    `,
  });
}
