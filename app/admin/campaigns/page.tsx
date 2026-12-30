import { db } from '@/lib/db';
import { requireAdmin } from '@/lib/auth';
import Link from 'next/link';
import CreateCampaignButton from './CreateCampaignButton';
import CampaignStatusSelect from './CampaignStatusSelect';

const STATUS_COLOR: Record<string, string> = {
  ACTIVE:    'bg-green-100 text-green-800',
  PAUSED:    'bg-amber-100 text-amber-800',
  PENDING_APPROVAL: 'bg-blue-100 text-blue-800',
  DRAFT:     'bg-slate-100 text-slate-600',
  COMPLETED: 'bg-slate-100 text-slate-700',
  REJECTED:  'bg-red-100 text-red-800',
};

export default async function AdminCampaignsPage() {
  await requireAdmin();

  const [campaigns, clients] = await Promise.all([
    db.campaign.findMany({
      orderBy: { createdAt: 'desc' },
      take: 100,
      include: { client: { select: { id: true, businessName: true } } },
    }),
    db.client.findMany({
      where:   { isActive: true },
      select:  { id: true, businessName: true },
      orderBy: { businessName: 'asc' },
      take: 200,
    }),
  ]);

  const totals = campaigns.reduce(
    (a, c) => ({ spend: a.spend + c.spend, leads: a.leads + c.leads, impressions: a.impressions + c.impressions }),
    { spend: 0, leads: 0, impressions: 0 },
  );

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 font-display">Campaigns ({campaigns.length})</h1>
          <p className="text-slate-500 text-sm">All Meta ad campaigns across the platform.</p>
        </div>
        <CreateCampaignButton clients={clients} />
      </div>

      <div className="grid grid-cols-3 gap-4">
        <div className="stat-card text-center">
          <div className="text-2xl font-black text-slate-900 font-display">{totals.impressions.toLocaleString('en-IN')}</div>
          <div className="text-slate-500 text-xs mt-1">Total Impressions</div>
        </div>
        <div className="stat-card text-center">
          <div className="text-2xl font-black text-primary-600 font-display">{totals.leads}</div>
          <div className="text-slate-500 text-xs mt-1">Total Leads</div>
        </div>
        <div className="stat-card text-center">
          <div className="text-2xl font-black text-green-600 font-display">₹{(totals.spend / 100).toLocaleString('en-IN')}</div>
          <div className="text-slate-500 text-xs mt-1">Total Ad Spend</div>
        </div>
      </div>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200">
                <th className="text-left px-5 py-3 text-xs font-bold text-slate-500 uppercase">Campaign</th>
                <th className="text-left px-4 py-3 text-xs font-bold text-slate-500 uppercase hidden md:table-cell">Client</th>
                <th className="text-left px-4 py-3 text-xs font-bold text-slate-500 uppercase">Status</th>
                <th className="text-left px-4 py-3 text-xs font-bold text-slate-500 uppercase">Leads</th>
                <th className="text-left px-4 py-3 text-xs font-bold text-slate-500 uppercase hidden lg:table-cell">Spend</th>
                <th className="text-left px-4 py-3 text-xs font-bold text-slate-500 uppercase hidden lg:table-cell">Budget/day</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody>
              {campaigns.length === 0 ? (
                <tr><td colSpan={7} className="text-center py-16 text-slate-400">No campaigns yet. Create one above.</td></tr>
              ) : campaigns.map(c => (
                <tr key={c.id} className="table-row">
                  <td className="px-5 py-3.5">
                    <div className="font-semibold text-slate-900">{c.name}</div>
                    <div className="text-slate-400 text-xs">{c.objective}</div>
                  </td>
                  <td className="px-4 py-3.5 hidden md:table-cell">
                    <Link href={`/admin/clients/${c.client.id}`} className="text-primary-600 hover:underline font-semibold text-sm">
                      {c.client.businessName}
                    </Link>
                  </td>
                  <td className="px-4 py-3.5">
                    <CampaignStatusSelect campaignId={c.id} currentStatus={c.status} />
                  </td>
                  <td className="px-4 py-3.5 font-bold text-primary-600">{c.leads}</td>
                  <td className="px-4 py-3.5 hidden lg:table-cell text-slate-600">₹{(c.spend/100).toLocaleString('en-IN')}</td>
                  <td className="px-4 py-3.5 hidden lg:table-cell text-slate-600">₹{(c.dailyBudget/100).toLocaleString('en-IN')}</td>
                  <td className="px-4 py-3.5">
                    <Link href={`/admin/clients/${c.client.id}`} className="text-xs text-primary-600 font-semibold hover:text-primary-700">
                      Client →
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
