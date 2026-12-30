'use client';
import { useEffect } from 'react';

type OrderItem = { name: string; qty: number; price: number; imageUrl?: string | null };
type Address   = { line1?: string; city?: string; state?: string; pincode?: string } | null;

type InvoiceOrder = {
  orderNumber:    string;
  customerName:   string;
  customerPhone:  string;
  customerEmail:  string | null;
  items:          OrderItem[];
  subtotal:       number;
  deliveryCharge: number;
  discountAmount: number;
  couponCode:     string | null;
  total:          number;
  address:        Address;
  notes:          string | null;
  status:         string;
  paymentStatus:  string;
  createdAt:      string;
};

type InvoiceBusiness = {
  businessName: string;
  phone:        string;
  email:        string | null;
  address:      string | null;
  city:         string;
  state:        string;
  logoUrl:      string | null;
  gstNumber:    string | null;
  subdomain:    string | null;
};

type Props = {
  order:      InvoiceOrder;
  business:   InvoiceBusiness;
  gstPercent: number; // 0 | 5 | 12 | 18 | 28
};

function fmt(paise: number) {
  return '₹' + (paise / 100).toLocaleString('en-IN', { minimumFractionDigits: 2 });
}

function fmtDate(iso: string) {
  return new Date(iso).toLocaleDateString('en-IN', { day: '2-digit', month: 'long', year: 'numeric' });
}

export default function InvoicePrint({ order, business, gstPercent }: Props) {
  useEffect(() => {
    document.title = `Invoice ${order.orderNumber} — ${business.businessName}`;
  }, [order.orderNumber, business.businessName]);

  // GST calculation (assume GST is already included in the total, extract it)
  const isGstApplicable = !!business.gstNumber && gstPercent > 0;
  // Taxable amount = total / (1 + gstPercent/100) if GST-inclusive
  // We show GST as extra on the invoice (GST-exclusive, more common for B2B)
  const taxableAmount = order.total; // before GST
  const gstAmount     = isGstApplicable ? Math.round(taxableAmount * gstPercent / 100) : 0;
  const cgst          = Math.round(gstAmount / 2);
  const sgst          = Math.round(gstAmount / 2);
  const grandTotal    = order.total + gstAmount;

  const paymentPaid = order.paymentStatus === 'CAPTURED';

  const siteUrl = business.subdomain
    ? `https://${business.subdomain}.growthmark.in`
    : null;

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: `
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body { font-family: 'Arial', 'Helvetica', sans-serif; color: #1e293b; background: #f1f5f9; }
        @media print {
          body { background: white; }
          .no-print { display: none !important; }
          .invoice-wrap { box-shadow: none !important; border: none !important; padding: 0 !important; margin: 0 !important; max-width: 100% !important; }
          @page { margin: 1cm; }
        }
        .invoice-wrap { max-width: 820px; margin: 32px auto; background: white; padding: 48px; box-shadow: 0 4px 32px rgba(0,0,0,0.1); border-radius: 8px; }
        table { width: 100%; border-collapse: collapse; }
        th { text-align: left; }
      ` }} />

      {/* Print toolbar */}
      <div className="no-print" style={{ background: '#1e293b', padding: '12px 24px', display: 'flex', alignItems: 'center', gap: '16px', position: 'sticky', top: 0, zIndex: 10 }}>
        <button onClick={() => window.print()} style={{ background: '#16A34A', color: '#fff', border: 'none', borderRadius: '8px', padding: '10px 24px', fontWeight: '700', fontSize: '14px', cursor: 'pointer' }}>
          🖨️ Print / Download PDF
        </button>
        <button onClick={() => window.close()} style={{ background: 'transparent', color: '#94a3b8', border: '1px solid #334155', borderRadius: '8px', padding: '10px 20px', fontSize: '14px', cursor: 'pointer' }}>
          ← Back
        </button>
        <span style={{ color: '#64748b', fontSize: '13px', marginLeft: 'auto' }}>
          Use Chrome → Print → Save as PDF for best results
        </span>
      </div>

      <div className="invoice-wrap">
        {/* ── Header ── */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '36px', borderBottom: '3px solid #0EA5E9', paddingBottom: '24px' }}>
          <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
            {business.logoUrl && (
              <img src={business.logoUrl} alt="logo" style={{ height: '60px', width: '60px', objectFit: 'contain', borderRadius: '8px' }} />
            )}
            <div>
              <div style={{ fontSize: '22px', fontWeight: '800', color: '#0f172a' }}>{business.businessName}</div>
              {business.address && <div style={{ fontSize: '12px', color: '#64748b', marginTop: '2px' }}>{business.address}</div>}
              <div style={{ fontSize: '12px', color: '#64748b' }}>{business.city}, {business.state}</div>
              {business.phone && <div style={{ fontSize: '12px', color: '#64748b' }}>📞 {business.phone}</div>}
              {business.email && <div style={{ fontSize: '12px', color: '#64748b' }}>✉ {business.email}</div>}
              {business.gstNumber && <div style={{ fontSize: '12px', color: '#1e40af', fontWeight: '700', marginTop: '4px' }}>GSTIN: {business.gstNumber}</div>}
            </div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: '28px', fontWeight: '900', color: '#0EA5E9', letterSpacing: '-1px' }}>TAX INVOICE</div>
            <table style={{ marginTop: '12px', fontSize: '13px' }}>
              <tbody>
                <tr>
                  <td style={{ color: '#64748b', paddingRight: '12px' }}>Invoice No.</td>
                  <td style={{ fontWeight: '700', color: '#0f172a' }}>{order.orderNumber}</td>
                </tr>
                <tr>
                  <td style={{ color: '#64748b', paddingRight: '12px', paddingTop: '4px' }}>Date</td>
                  <td style={{ fontWeight: '600', paddingTop: '4px' }}>{fmtDate(order.createdAt)}</td>
                </tr>
                <tr>
                  <td style={{ color: '#64748b', paddingRight: '12px', paddingTop: '4px' }}>Status</td>
                  <td style={{ paddingTop: '4px' }}>
                    <span style={{ background: paymentPaid ? '#dcfce7' : '#fef3c7', color: paymentPaid ? '#166534' : '#92400e', fontWeight: '700', fontSize: '11px', padding: '2px 8px', borderRadius: '99px' }}>
                      {paymentPaid ? '✓ PAID' : 'PENDING'}
                    </span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* ── Bill To ── */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px', marginBottom: '32px' }}>
          <div>
            <div style={{ fontSize: '11px', fontWeight: '800', color: '#94a3b8', letterSpacing: '1px', marginBottom: '8px', textTransform: 'uppercase' }}>Bill To</div>
            <div style={{ fontSize: '15px', fontWeight: '700', color: '#0f172a' }}>{order.customerName}</div>
            <div style={{ fontSize: '13px', color: '#64748b', marginTop: '2px' }}>📞 {order.customerPhone}</div>
            {order.customerEmail && <div style={{ fontSize: '13px', color: '#64748b' }}>✉ {order.customerEmail}</div>}
            {order.address && (
              <div style={{ fontSize: '13px', color: '#64748b', marginTop: '4px', lineHeight: '1.5' }}>
                {order.address.line1 && <div>{order.address.line1}</div>}
                {(order.address.city || order.address.state) && <div>{[order.address.city, order.address.state, order.address.pincode].filter(Boolean).join(', ')}</div>}
              </div>
            )}
          </div>
          {siteUrl && (
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: '11px', fontWeight: '800', color: '#94a3b8', letterSpacing: '1px', marginBottom: '8px', textTransform: 'uppercase' }}>Sold By</div>
              <div style={{ fontSize: '12px', color: '#64748b' }}>{siteUrl}</div>
            </div>
          )}
        </div>

        {/* ── Items table ── */}
        <table style={{ marginBottom: '24px' }}>
          <thead>
            <tr style={{ background: '#0EA5E9' }}>
              <th style={{ padding: '10px 12px', fontSize: '12px', color: '#fff', fontWeight: '700', borderRadius: '6px 0 0 0' }}>#</th>
              <th style={{ padding: '10px 12px', fontSize: '12px', color: '#fff', fontWeight: '700' }}>Item Description</th>
              <th style={{ padding: '10px 12px', fontSize: '12px', color: '#fff', fontWeight: '700', textAlign: 'center' }}>Qty</th>
              <th style={{ padding: '10px 12px', fontSize: '12px', color: '#fff', fontWeight: '700', textAlign: 'right' }}>Unit Price</th>
              <th style={{ padding: '10px 12px', fontSize: '12px', color: '#fff', fontWeight: '700', textAlign: 'right', borderRadius: '0 6px 0 0' }}>Amount</th>
            </tr>
          </thead>
          <tbody>
            {order.items.map((item, i) => (
              <tr key={i} style={{ background: i % 2 === 0 ? '#f8fafc' : '#fff', borderBottom: '1px solid #f1f5f9' }}>
                <td style={{ padding: '10px 12px', fontSize: '13px', color: '#94a3b8' }}>{i + 1}</td>
                <td style={{ padding: '10px 12px', fontSize: '14px', fontWeight: '600', color: '#0f172a' }}>{item.name}</td>
                <td style={{ padding: '10px 12px', fontSize: '13px', color: '#64748b', textAlign: 'center' }}>{item.qty}</td>
                <td style={{ padding: '10px 12px', fontSize: '13px', color: '#64748b', textAlign: 'right' }}>{fmt(item.price)}</td>
                <td style={{ padding: '10px 12px', fontSize: '14px', fontWeight: '700', color: '#0f172a', textAlign: 'right' }}>{fmt(item.price * item.qty)}</td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* ── Totals ── */}
        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
          <table style={{ width: '300px', fontSize: '13px' }}>
            <tbody>
              <tr>
                <td style={{ padding: '5px 0', color: '#64748b' }}>Subtotal</td>
                <td style={{ padding: '5px 0', textAlign: 'right', fontWeight: '600' }}>{fmt(order.subtotal)}</td>
              </tr>
              {order.discountAmount > 0 && (
                <tr>
                  <td style={{ padding: '5px 0', color: '#16A34A' }}>Discount{order.couponCode ? ` (${order.couponCode})` : ''}</td>
                  <td style={{ padding: '5px 0', textAlign: 'right', color: '#16A34A', fontWeight: '600' }}>−{fmt(order.discountAmount)}</td>
                </tr>
              )}
              {order.deliveryCharge > 0 && (
                <tr>
                  <td style={{ padding: '5px 0', color: '#64748b' }}>Delivery</td>
                  <td style={{ padding: '5px 0', textAlign: 'right', fontWeight: '600' }}>{fmt(order.deliveryCharge)}</td>
                </tr>
              )}
              {isGstApplicable && (
                <>
                  <tr>
                    <td style={{ padding: '5px 0', color: '#64748b' }}>CGST @ {gstPercent / 2}%</td>
                    <td style={{ padding: '5px 0', textAlign: 'right', fontWeight: '600' }}>{fmt(cgst)}</td>
                  </tr>
                  <tr>
                    <td style={{ padding: '5px 0', color: '#64748b' }}>SGST @ {gstPercent / 2}%</td>
                    <td style={{ padding: '5px 0', textAlign: 'right', fontWeight: '600' }}>{fmt(sgst)}</td>
                  </tr>
                </>
              )}
              <tr style={{ borderTop: '2px solid #0EA5E9' }}>
                <td style={{ padding: '10px 0 5px', fontWeight: '800', fontSize: '15px' }}>
                  {isGstApplicable ? 'Grand Total (Incl. GST)' : 'Total'}
                </td>
                <td style={{ padding: '10px 0 5px', textAlign: 'right', fontWeight: '900', fontSize: '17px', color: '#0EA5E9' }}>
                  {fmt(grandTotal)}
                </td>
              </tr>
              {isGstApplicable && (
                <tr>
                  <td colSpan={2} style={{ fontSize: '11px', color: '#94a3b8', paddingTop: '2px' }}>
                    Total GST: {fmt(gstAmount)} (CGST {fmt(cgst)} + SGST {fmt(sgst)})
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* ── Notes ── */}
        {order.notes && (
          <div style={{ marginTop: '24px', background: '#fef9ec', border: '1px solid #fcd34d', borderRadius: '8px', padding: '12px 16px' }}>
            <div style={{ fontSize: '11px', fontWeight: '800', color: '#92400e', letterSpacing: '0.5px', textTransform: 'uppercase', marginBottom: '4px' }}>Order Notes</div>
            <div style={{ fontSize: '13px', color: '#78350f' }}>{order.notes}</div>
          </div>
        )}

        {/* ── Footer ── */}
        <div style={{ marginTop: '40px', borderTop: '1px solid #e2e8f0', paddingTop: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
          <div>
            <div style={{ fontSize: '12px', color: '#94a3b8' }}>Thank you for your business!</div>
            {siteUrl && <div style={{ fontSize: '12px', color: '#0EA5E9', marginTop: '2px' }}>{siteUrl}</div>}
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ height: '1px', background: '#94a3b8', width: '160px', marginBottom: '4px' }} />
            <div style={{ fontSize: '11px', color: '#94a3b8' }}>Authorized Signatory</div>
            <div style={{ fontSize: '12px', fontWeight: '700', color: '#0f172a', marginTop: '1px' }}>{business.businessName}</div>
          </div>
        </div>

        <div style={{ marginTop: '20px', textAlign: 'center', fontSize: '10px', color: '#cbd5e1' }}>
          This is a computer-generated invoice. No signature required.
        </div>
      </div>
    </>
  );
}
