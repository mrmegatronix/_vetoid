import { Platform, Share } from 'react-native';
import * as Print from 'expo-print';
import { ShiftBackupRecord, ShiftTally, StaffRole } from '../types/verification';
import { verifyAuditHashChain } from '../domain/auditHashChain';

export interface VenuePairingPayload {
  venueName: string;
  pairingCode: string;
  minimumAge: number;
  venueCapacity: number;
}

export interface CombinedVenueReport {
  venueName: string;
  pairingCode: string;
  generatedAtNz: string;
  shiftCount: number;
  staffBreakdown: Array<{
    staffName: string;
    staffRole: StaffRole;
    totalScanned: number;
    pass18Plus: number;
    under18: number;
    expired: number;
    invalidDoc: number;
    faceMismatchRefusals: number;
    shiftStartedAt: string;
  }>;
  totals: {
    totalScanned: number;
    pass18Plus: number;
    under18: number;
    expired: number;
    invalidDoc: number;
    faceMismatchRefusals: number;
    peakHeadcount: number;
  };
  allChainsIntact: boolean;
}

export function generateVenuePairingCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  for (let i = 0; i < 4; i++) {
    suffix += chars[Math.floor(Math.random() * chars.length)];
  }
  return `NZ-${suffix}`;
}

export function buildVenuePairingQrPayload(payload: VenuePairingPayload): string {
  const params = new URLSearchParams({
    venue: payload.venueName.trim() || 'NZ Licensed Venue',
    code: payload.pairingCode.trim().toUpperCase(),
    age: String(payload.minimumAge),
    cap: String(payload.venueCapacity),
  });
  return `vetoid://pair?${params.toString()}`;
}

export function parseVenuePairingQrPayload(raw: string): VenuePairingPayload | null {
  const trimmed = raw.trim();
  if (!/^vetoid:\/\/pair\?/i.test(trimmed)) return null;
  try {
    const url = new URL(trimmed.replace(/^vetoid:\/\//i, 'https://vetoid.local/'));
    const code = (url.searchParams.get('code') ?? '').trim().toUpperCase();
    const venueName = (url.searchParams.get('venue') ?? '').trim();
    if (!code) return null;
    const minimumAge = Number(url.searchParams.get('age') ?? 18) || 18;
    const venueCapacity = Number(url.searchParams.get('cap') ?? 150) || 150;
    return {
      venueName: venueName || 'Paired Venue',
      pairingCode: code,
      minimumAge,
      venueCapacity,
    };
  } catch {
    return null;
  }
}

/**
 * Encodes a staff member's shift totals into a compact sync string/QR so the Duty Manager
 * can combine multi-device door shifts into one Venue End-of-Shift Report.
 */
export function buildStaffShiftSyncPayload(tally: ShiftTally): string {
  return JSON.stringify({
    type: 'vetoid_shift_sync_v1',
    venueName: tally.venueName,
    venuePairingCode: tally.venuePairingCode,
    staffName: tally.staffName || 'Door Staff',
    staffRole: tally.staffRole,
    shiftStartedAt: tally.shiftStartedAt,
    shiftEndedAt: tally.shiftEndedAt ?? new Date().toISOString(),
    totalScanned: tally.totalScanned,
    pass18Plus: tally.pass18Plus,
    under18: tally.under18,
    expired: tally.expired,
    invalidDoc: tally.invalidDoc,
    manualFallback: tally.manualFallback,
    faceMismatchRefusals: tally.faceMismatchRefusals,
    peakHeadcount: tally.peakHeadcount ?? 0,
  });
}

export function parseStaffShiftSyncPayload(raw: string): ShiftBackupRecord | null {
  try {
    const obj = JSON.parse(raw.trim());
    if (obj?.type !== 'vetoid_shift_sync_v1' || typeof obj.venuePairingCode !== 'string') {
      return null;
    }
    const nowIso = new Date().toISOString();
    return {
      id: `sync-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      venueName: String(obj.venueName || 'Paired Venue'),
      venuePairingCode: String(obj.venuePairingCode).toUpperCase(),
      staffName: String(obj.staffName || 'Door Staff'),
      staffRole: obj.staffRole as StaffRole,
      shiftStartedAt: String(obj.shiftStartedAt || nowIso),
      shiftEndedAt: String(obj.shiftEndedAt || nowIso),
      backedUpAt: nowIso,
      totalScanned: Number(obj.totalScanned) || 0,
      pass18Plus: Number(obj.pass18Plus) || 0,
      under18: Number(obj.under18) || 0,
      expired: Number(obj.expired) || 0,
      invalidDoc: Number(obj.invalidDoc) || 0,
      manualFallback: Number(obj.manualFallback) || 0,
      faceMismatchRefusals: Number(obj.faceMismatchRefusals) || 0,
      currentHeadcount: 0,
      peakHeadcount: Number(obj.peakHeadcount) || 0,
      events: [],
    };
  } catch {
    return null;
  }
}

/**
 * Combines active shift + archived/imported shifts sharing the venue pairing code
 * into a unified End-of-Shift Venue Report.
 */
export function buildCombinedVenueReport(
  venueName: string,
  pairingCode: string,
  activeShift: ShiftTally,
  archivedBackups: ShiftBackupRecord[]
): CombinedVenueReport {
  const normCode = pairingCode.trim().toUpperCase();
  const matching: Array<ShiftTally | ShiftBackupRecord> = [];

  if (!normCode || activeShift.venuePairingCode.toUpperCase() === normCode) {
    if (activeShift.totalScanned > 0 || archivedBackups.length === 0) {
      matching.push(activeShift);
    }
  }
  for (const b of archivedBackups) {
    if (!normCode || b.venuePairingCode.toUpperCase() === normCode) {
      matching.push(b);
    }
  }

  const totals = {
    totalScanned: 0,
    pass18Plus: 0,
    under18: 0,
    expired: 0,
    invalidDoc: 0,
    faceMismatchRefusals: 0,
    peakHeadcount: 0,
  };

  let allChainsIntact = true;
  const staffBreakdown = matching.map((s) => {
    totals.totalScanned += s.totalScanned;
    totals.pass18Plus += s.pass18Plus;
    totals.under18 += s.under18;
    totals.expired += s.expired;
    totals.invalidDoc += s.invalidDoc;
    totals.faceMismatchRefusals += s.faceMismatchRefusals;
    totals.peakHeadcount = Math.max(totals.peakHeadcount, s.peakHeadcount ?? 0);
    if (!verifyAuditHashChain(s.events ?? []).valid) {
      allChainsIntact = false;
    }
    return {
      staffName: s.staffName || 'Unassigned Staff',
      staffRole: s.staffRole,
      totalScanned: s.totalScanned,
      pass18Plus: s.pass18Plus,
      under18: s.under18,
      expired: s.expired,
      invalidDoc: s.invalidDoc,
      faceMismatchRefusals: s.faceMismatchRefusals,
      shiftStartedAt: s.shiftStartedAt,
    };
  });

  const generatedAtNz = new Intl.DateTimeFormat('en-NZ', {
    timeZone: 'Pacific/Auckland',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(new Date());

  return {
    venueName: venueName || activeShift.venueName || 'NZ Licensed Venue',
    pairingCode: normCode || 'UNPAIRED',
    generatedAtNz,
    shiftCount: matching.length,
    staffBreakdown,
    totals,
    allChainsIntact,
  };
}

export function buildCombinedVenueCsv(report: CombinedVenueReport): string {
  const lines: string[] = [
    '# VetoID Combined Venue End-of-Shift Report (NZ Privacy Act 2020 Compliant - Zero Patron PII)',
    `Venue Name,${report.venueName}`,
    `Venue Pairing Code,${report.pairingCode}`,
    `Generated (NZ),${report.generatedAtNz}`,
    `Combined Shifts,${report.shiftCount}`,
    `Audit Chain Integrity,${report.allChainsIntact ? 'VERIFIED_INTACT' : 'CHECK_REQUIRED'}`,
    `Combined Total Scanned,${report.totals.totalScanned}`,
    `Combined Pass,${report.totals.pass18Plus}`,
    `Combined Under Age,${report.totals.under18}`,
    `Combined Expired,${report.totals.expired}`,
    `Combined Invalid Doc,${report.totals.invalidDoc}`,
    `Combined Face Mismatch,${report.totals.faceMismatchRefusals}`,
    `Peak Venue Headcount,${report.totals.peakHeadcount}`,
    '',
    'Staff_Name,Staff_Role,Shift_Start_ISO,Total_Scanned,Pass,Under_Age,Expired,Invalid_Doc,Face_Mismatch',
    ...report.staffBreakdown.map(
      (r) =>
        `"${r.staffName.replace(/"/g, '""')}",${r.staffRole},${r.shiftStartedAt},${r.totalScanned},${r.pass18Plus},${r.under18},${r.expired},${r.invalidDoc},${r.faceMismatchRefusals}`
    ),
  ];
  return lines.join('\n');
}

export async function exportCombinedVenueReportCsv(
  report: CombinedVenueReport
): Promise<void> {
  const csv = buildCombinedVenueCsv(report);
  const filename = `vetoid-venue-report-${report.pairingCode}.csv`;

  if (Platform.OS === 'web' && typeof document !== 'undefined') {
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    return;
  }

  await Share.share({ title: filename, message: csv });
}

function escapeHtml(raw: string): string {
  return String(raw)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export async function printCombinedVenueReport(
  report: CombinedVenueReport
): Promise<void> {
  const rowsHtml = report.staffBreakdown
    .map(
      (r) => `
      <tr>
        <td>${escapeHtml(r.staffName)}</td>
        <td>${escapeHtml(r.staffRole)}</td>
        <td>${r.totalScanned}</td>
        <td>${r.pass18Plus}</td>
        <td>${r.under18}</td>
        <td>${r.expired}</td>
        <td>${r.invalidDoc}</td>
        <td>${r.faceMismatchRefusals}</td>
      </tr>`
    )
    .join('');

  const html = `<!doctype html>
<html>
  <head>
    <meta charset="utf-8" />
    <title>VetoID Venue Report — ${escapeHtml(report.venueName)}</title>
    <style>
      body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; color: #111; padding: 20px; }
      h1 { margin: 0 0 4px; font-size: 22px; }
      .meta { color: #555; font-size: 13px; margin-bottom: 16px; }
      .grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; margin-bottom: 18px; }
      .box { border: 1px solid #cbd5e1; border-radius: 8px; padding: 10px; }
      .val { font-size: 22px; font-weight: 800; }
      .lbl { font-size: 11px; color: #555; }
      table { width: 100%; border-collapse: collapse; font-size: 13px; }
      th, td { border: 1px solid #cbd5e1; padding: 8px; text-align: left; }
      th { background: #f1f5f9; }
    </style>
  </head>
  <body>
    <h1>VetoID Combined Venue Report — ${escapeHtml(report.venueName)}</h1>
    <div class="meta">Pairing Code: <strong>${escapeHtml(report.pairingCode)}</strong> • Generated (NZ): ${escapeHtml(report.generatedAtNz)} • Audit Chain: ${report.allChainsIntact ? 'VERIFIED INTACT' : 'CHECK'}</div>
    <div class="grid">
      <div class="box"><div class="val">${report.totals.totalScanned}</div><div class="lbl">TOTAL SCANS</div></div>
      <div class="box"><div class="val">${report.totals.pass18Plus}</div><div class="lbl">PASS</div></div>
      <div class="box"><div class="val">${report.totals.under18}</div><div class="lbl">UNDER AGE</div></div>
      <div class="box"><div class="val">${report.totals.peakHeadcount}</div><div class="lbl">PEAK HEADCOUNT</div></div>
    </div>
    <table>
      <thead>
        <tr><th>Staff</th><th>Position</th><th>Total</th><th>Pass</th><th>Under Age</th><th>Expired</th><th>Invalid</th><th>Face Refusal</th></tr>
      </thead>
      <tbody>${rowsHtml}</tbody>
    </table>
  </body>
</html>`;

  if (Platform.OS === 'web' && typeof window !== 'undefined') {
    const win = window.open('', '_blank', 'width=900,height=700');
    if (win) {
      win.document.open();
      win.document.write(html);
      win.document.close();
      win.focus();
      setTimeout(() => win.print(), 250);
      return;
    }
    window.print();
    return;
  }

  await Print.printAsync({ html });
}
