import { getClientFromSession } from '@/lib/auth';
import { db } from '@/lib/db';
import { redirect } from 'next/navigation';
import { FileBarChart2, Globe, Users, Image, IndianRupee, TrendingUp, Mail } from 'lucide-react';
import { DownloadReportButton } from './DownloadReportButton';

const MONTHS = ['', 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function formatINR(paise: number) {
  return `₹${(paise / 100).toLocaleString('en-IN')}`;
}

export default async function ReportsPage() {
  let client;
  try { ({ client } = await getClientFromSession()); }
  catch { redirect('/login'); }

  const reports = await db.monthlyReport.findMany({
    where:   { clientId: client.id },
    orderBy: [{ year: 'desc' }, { month: 'desc' }],
  });

  return (
    <div className="space-y-6">
      <div className="page-header">
        <div>
          <h1 className="page-title">Monthly Reports</h1>
          <p className="text-slate-500 text-sm">Your digital marketing performance, month by month.</p>
        </div>
      </div>

      {reports.length === 0 ? (
        <div className="card p-16 text-center">
          <FileBarChart2 size={40} className="mx-auto text-slate-200 mb-4" />
          <div className="text-slate-700 font-bold text-lg">No reports yet</div>
          <p className="text-slate-400 text-sm mt-2 max-w-sm mx-auto">
            Your first monthly performance report will appear here at the end of the month.
            You'll also receive it by email.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {reports.map((report, i) => {
            const isLatest = i === 0;
            return (
              <div key={report.id}
                className={`card p-5 ${isLatest ? 'ring-2 ring-primary-200' : ''}`}>
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className={`p-2.5 rounded-xl ${isLatest ? 'bg-primary-50' : 'bg-slate-50'}`}>
                      <FileBarChart2 size={18} className={isLatest ? 'text-primary-600' : 'text-slate-400'} />
                    </div>
                    <div>
                      <div className="font-bold text-slate-900 text-base">
                        {MONTHS[report.month]} {report.year}
                      </div>
                      {isLatest && (
                        <span className="text-xs font-semibold text-primary-600 bg-primary-50 px-2 py-0.5 rounded-full">
                          Latest
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <DownloadReportButton report={{
                      id: report.id,
                      month: report.month,
                      year: report.year,
                      businessName: client.businessName,
                      websiteVisits: report.websiteVisits,
                      totalLeads: report.totalLeads,
                      newLeads: report.newLeads,
                      creativesPublished: report.creativesPublished,
                      adSpend: report.adSpend,
                      adImpressions: report.adImpressions,
                      adLeads: report.adLeads,
                      summary: report.summary,
                    }} />
                    {report.sentAt && (
                      <div className="flex items-center gap-1.5 text-xs text-slate-400">
                        <Mail size={12} />
                        Sent {new Date(report.sentAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                      </div>
                    )}
                  </div>
                </div>

                {/* Metric grid */}
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                  {[
                    {
                      icon: Globe,
                      label: 'Website Visits',
                      value: report.websiteVisits.toLocaleString('en-IN'),
                      color: 'text-blue-600',
                      bg:   'bg-blue-50',
                    },
                    {
                      icon: Users,
                      label: 'Total Leads',
                      value: report.totalLeads.toString(),
                      color: 'text-primary-600',
                      bg:   'bg-primary-50',
                    },
                    {
                      icon: TrendingUp,
                      label: 'Ad Leads',
                      value: report.adLeads.toString(),
                      color: 'text-green-600',
                      bg:   'bg-green-50',
                    },
                    {
                      icon: Image,
                      label: 'Creatives Published',
                      value: report.creativesPublished.toString(),
                      color: 'text-amber-600',
                      bg:   'bg-amber-50',
                    },
                    {
                      icon: IndianRupee,
                      label: 'Ad Spend',
                      value: formatINR(report.adSpend),
                      color: 'text-rose-600',
                      bg:   'bg-rose-50',
                    },
                    {
                      icon: TrendingUp,
                      label: 'Impressions',
                      value: report.adImpressions.toLocaleString('en-IN'),
                      color: 'text-indigo-600',
                      bg:   'bg-indigo-50',
                    },
                  ].map(metric => (
                    <div key={metric.label} className="bg-slate-50 rounded-xl p-3 border border-slate-100">
                      <div className={`inline-flex p-1.5 rounded-lg ${metric.bg} mb-2`}>
                        <metric.icon size={13} className={metric.color} />
                      </div>
                      <div className={`font-black text-lg font-display ${metric.color}`}>
                        {metric.value}
                      </div>
                      <div className="text-slate-500 text-xs mt-0.5 leading-tight">{metric.label}</div>
                    </div>
                  ))}
                </div>

                {/* Summary (if present) */}
                {report.summary && (
                  <div className="mt-4 bg-blue-50 rounded-xl p-4 border border-blue-100">
                    <div className="text-xs font-bold text-blue-700 uppercase tracking-wide mb-1">
                      Summary from your team
                    </div>
                    <p className="text-blue-800 text-sm leading-relaxed">{report.summary}</p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Info box */}
      <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 text-sm text-slate-600">
        <strong>Reports are generated automatically</strong> at the start of each month and emailed to you.
        They capture your website visits, leads, creatives, and ad performance from the previous month.
      </div>
    </div>
  );
}
