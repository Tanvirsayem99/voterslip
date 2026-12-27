import React, { useMemo } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Language, Voter, WorkspaceBrand } from '../types';
import { formatCount, formatNum, T } from '../lib/i18n';

interface AnalyticsPanelProps {
  voters: Voter[];
  brand: WorkspaceBrand;
  lang: Language;
}

export function AnalyticsPanel({ voters, brand, lang }: AnalyticsPanelProps) {
  const stats = useMemo(() => {
    let male = 0;
    let female = 0;
    let other = 0;
    let printed = 0;

    const byWard = new Map<
      string,
      { ward: string; male: number; female: number; other: number; total: number; printed: number }
    >();
    const byArea = new Map<
      string,
      { area: string; ward: string; male: number; female: number; total: number; printed: number }
    >();

    for (const v of voters) {
      if (v.gender === 'male') male += 1;
      else if (v.gender === 'female') female += 1;
      else other += 1;
      if (v.printCount > 0) printed += 1;

      const w = byWard.get(v.ward) || {
        ward: v.ward,
        male: 0,
        female: 0,
        other: 0,
        total: 0,
        printed: 0,
      };
      w.total += 1;
      if (v.gender === 'male') w.male += 1;
      else if (v.gender === 'female') w.female += 1;
      else w.other += 1;
      if (v.printCount > 0) w.printed += 1;
      byWard.set(v.ward, w);

      const key = `${v.ward}__${v.area}`;
      const a = byArea.get(key) || {
        area: v.area,
        ward: v.ward,
        male: 0,
        female: 0,
        total: 0,
        printed: 0,
      };
      a.total += 1;
      if (v.gender === 'male') a.male += 1;
      else if (v.gender === 'female') a.female += 1;
      if (v.printCount > 0) a.printed += 1;
      byArea.set(key, a);
    }

    const wardRows = Array.from(byWard.values()).sort((a, b) => a.ward.localeCompare(b.ward));
    const areaRows = Array.from(byArea.values()).sort((a, b) => b.total - a.total);

    return { male, female, other, printed, wardRows, areaRows };
  }, [voters]);

  const genderChartData = [
    { name: lang === 'bn' ? 'পুরুষ' : 'Male', value: stats.male, color: brand.primaryColor },
    { name: lang === 'bn' ? 'মহিলা' : 'Female', value: stats.female, color: brand.accentColor },
    ...(stats.other > 0
      ? [{ name: lang === 'bn' ? 'তৃতীয় লিঙ্গ' : 'Other', value: stats.other, color: '#64748b' }]
      : []),
  ];

  const wardChartData = stats.wardRows.map((w) => ({
    label: `${T[lang].wardLabel} ${formatNum(w.ward, lang)}`,
    male: w.male,
    female: w.female,
  }));

  const printPct = voters.length > 0 ? Math.round((stats.printed / voters.length) * 100) : 0;

  return (
    <div className="space-y-6">
      {/* KPI Summary Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: T[lang].totalVoters, value: voters.length, sub: `${stats.wardRows.length} ${lang === 'bn' ? 'টি ওয়ার্ড' : 'wards'}` },
          {
            label: T[lang].maleVoters,
            value: stats.male,
            sub: `${voters.length ? formatNum(Math.round((stats.male / voters.length) * 100), lang) : '0'}%`,
          },
          {
            label: T[lang].femaleVoters,
            value: stats.female,
            sub: `${voters.length ? formatNum(Math.round((stats.female / voters.length) * 100), lang) : '0'}%`,
          },
          {
            label: T[lang].printedSlips,
            value: stats.printed,
            sub: `${formatNum(printPct, lang)}% ${lang === 'bn' ? 'সম্পন্ন' : 'completed'}`,
          },
        ].map((kpi) => (
          <div key={kpi.label} className="bg-white border border-[#E4E7EC] rounded-xl p-5">
            <div className="text-xs font-medium text-[#6B7280]">{kpi.label}</div>
            <div className="text-3xl font-bold font-mono tabular-nums text-[#111827] mt-1.5">
              {formatCount(kpi.value, lang)}
            </div>
            <div className="text-xs text-[#4B5563] mt-1">{kpi.sub}</div>
          </div>
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-[1.5fr_1fr] gap-6">
        <div className="bg-white border border-[#E4E7EC] rounded-xl p-5">
          <h3 className="text-sm font-semibold text-[#111827] mb-4">
            {lang === 'bn' ? 'ওয়ার্ড ও লিঙ্গভিত্তিক ভোটার সংখ্যা' : 'Voters by Ward & Gender'}
          </h3>
          {wardChartData.length === 0 ? (
            <div className="h-[260px] flex items-center justify-center text-sm text-[#6B7280]">
              {T[lang].noVotersTitle}
            </div>
          ) : (
            <div className="h-[260px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={wardChartData} barGap={6}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E4E7EC" />
                  <XAxis dataKey="label" tick={{ fontSize: 12, fill: '#4B5563' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 12, fill: '#6B7280' }} axisLine={false} tickLine={false} allowDecimals={false} />
                  <Tooltip
                    contentStyle={{
                      borderRadius: '8px',
                      border: '1px solid #E4E7EC',
                      fontSize: '12px',
                    }}
                  />
                  <Bar
                    dataKey="male"
                    name={lang === 'bn' ? 'পুরুষ' : 'Male'}
                    fill={brand.primaryColor}
                    radius={[4, 4, 0, 0]}
                    maxBarSize={38}
                  />
                  <Bar
                    dataKey="female"
                    name={lang === 'bn' ? 'মহিলা' : 'Female'}
                    fill={brand.accentColor}
                    radius={[4, 4, 0, 0]}
                    maxBarSize={38}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        <div className="bg-white border border-[#E4E7EC] rounded-xl p-5">
          <h3 className="text-sm font-semibold text-[#111827] mb-4">
            {lang === 'bn' ? 'লিঙ্গভিত্তিক অনুপাত' : 'Gender Breakdown'}
          </h3>
          {voters.length === 0 ? (
            <div className="h-[220px] flex items-center justify-center text-sm text-[#6B7280]">
              {T[lang].noVotersTitle}
            </div>
          ) : (
            <>
              <div className="h-[200px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={genderChartData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={56}
                      outerRadius={82}
                      paddingAngle={2}
                    >
                      {genderChartData.map((entry) => (
                        <Cell key={entry.name} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        borderRadius: '8px',
                        border: '1px solid #E4E7EC',
                        fontSize: '12px',
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="space-y-2 mt-2 pt-3 border-t border-[#F1F3F6] text-xs">
                {genderChartData.map((item) => (
                  <div key={item.name} className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span
                        style={{ backgroundColor: item.color }}
                        className="w-2.5 h-2.5 rounded-sm inline-block"
                      />
                      <span className="text-[#374151] font-medium">{item.name}</span>
                    </div>
                    <span className="font-mono tabular-nums font-semibold text-[#111827]">
                      {formatCount(item.value, lang)} (
                      {formatNum(Math.round((item.value / voters.length) * 100), lang)}%)
                    </span>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </div>

      {/* Area-wise Summary Table */}
      <div className="bg-white border border-[#E4E7EC] rounded-xl overflow-hidden">
        <div className="px-5 py-3.5 border-b border-[#E4E7EC]">
          <h3 className="text-sm font-semibold text-[#111827]">
            {lang === 'bn' ? 'এলাকা ও পাড়াভিত্তিক বিস্তারিত পরিসংখ্যান' : 'Area & Para Breakdown'}
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-[13px]">
            <thead>
              <tr className="bg-[#F8FAFC] border-b border-[#E4E7EC] text-xs font-semibold text-[#4B5563]">
                <th className="py-2.5 px-5">{T[lang].area}</th>
                <th className="py-2.5 px-4">{T[lang].ward}</th>
                <th className="py-2.5 px-4 text-right">{T[lang].maleVoters}</th>
                <th className="py-2.5 px-4 text-right">{T[lang].femaleVoters}</th>
                <th className="py-2.5 px-4 text-right">{T[lang].totalVoters}</th>
                <th className="py-2.5 px-5 text-right">{T[lang].printedSlips}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F1F3F6]">
              {stats.areaRows.map((row) => (
                <tr key={`${row.ward}-${row.area}`} className="h-10 hover:bg-[#F9FAFB]">
                  <td className="py-2 px-5 font-medium text-[#111827]">{row.area}</td>
                  <td className="py-2 px-4 text-[#4B5563] tabular-nums">
                    {T[lang].wardLabel} {formatNum(row.ward, lang)}
                  </td>
                  <td className="py-2 px-4 text-right font-mono tabular-nums text-[#374151]">
                    {formatCount(row.male, lang)}
                  </td>
                  <td className="py-2 px-4 text-right font-mono tabular-nums text-[#374151]">
                    {formatCount(row.female, lang)}
                  </td>
                  <td className="py-2 px-4 text-right font-mono tabular-nums font-semibold text-[#111827]">
                    {formatCount(row.total, lang)}
                  </td>
                  <td className="py-2 px-5 text-right font-mono tabular-nums text-[#15803D]">
                    {formatCount(row.printed, lang)} / {formatCount(row.total, lang)}
                  </td>
                </tr>
              ))}
              {stats.areaRows.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-sm text-[#6B7280]">
                    {T[lang].noVotersTitle}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
