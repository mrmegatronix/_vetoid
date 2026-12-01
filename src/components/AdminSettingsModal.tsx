import React, { useMemo, useState } from 'react';
import {
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { BarcodeScanningResult, CameraView, useCameraPermissions } from 'expo-camera';
import QRCode from 'qrcode';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  buildCombinedVenueReport,
  buildVenuePairingQrPayload,
  exportCombinedVenueReportCsv,
  generateVenuePairingCode,
  parseStaffShiftSyncPayload,
  printCombinedVenueReport,
} from '../storage/venueReportStore';
import {
  ShiftBackupRecord,
  ShiftTally,
  VenueSettings,
} from '../types/verification';

interface AdminSettingsModalProps {
  visible: boolean;
  tally: ShiftTally;
  backups: ShiftBackupRecord[];
  settings: VenueSettings;
  isDutyManagerAuthorized: boolean;
  onSaveVenueSetup: (venueName: string, pairingCode: string) => Promise<void>;
  onUpdateSettings: (next: VenueSettings) => Promise<void>;
  onImportStaffShift: (record: ShiftBackupRecord) => Promise<void>;
  onClose: () => void;
}

const AGE_POLICY_OPTIONS = [18, 20, 25];
const CAPACITY_OPTIONS = [100, 150, 250, 500];

export const AdminSettingsModal: React.FC<AdminSettingsModalProps> = ({
  visible,
  tally,
  backups,
  settings,
  isDutyManagerAuthorized,
  onSaveVenueSetup,
  onUpdateSettings,
  onImportStaffShift,
  onClose,
}) => {
  const [permission, requestPermission] = useCameraPermissions();
  const [scanningStaffQr, setScanningStaffQr] = useState(false);
  const [venueNameInput, setVenueNameInput] = useState(
    settings.venueName || tally.venueName || ''
  );
  const [pairingCodeInput, setPairingCodeInput] = useState(
    settings.venuePairingCode || tally.venuePairingCode || generateVenuePairingCode()
  );
  const [overridePinInput, setOverridePinInput] = useState(settings.overridePin);
  const [importJson, setImportJson] = useState('');
  const [statusBanner, setStatusBanner] = useState('');

  const activeVenueName = settings.venueName || tally.venueName || 'NZ Licensed Venue';
  const activePairingCode = settings.venuePairingCode || tally.venuePairingCode || '';

  const pairingQrPayload = useMemo(() => {
    if (!activePairingCode) return '';
    return buildVenuePairingQrPayload({
      venueName: activeVenueName,
      pairingCode: activePairingCode,
      minimumAge: settings.minimumAge,
      venueCapacity: settings.venueCapacity,
    });
  }, [activeVenueName, activePairingCode, settings.minimumAge, settings.venueCapacity]);

  const qrMatrix = useMemo(() => {
    if (!pairingQrPayload) return null;
    const qr = QRCode.create(pairingQrPayload, { errorCorrectionLevel: 'M' });
    const size = qr.modules.size;
    const rows: boolean[][] = [];
    for (let r = 0; r < size; r++) {
      const row: boolean[] = [];
      for (let c = 0; c < size; c++) {
        row.push(qr.modules.get(r, c) === 1);
      }
      rows.push(row);
    }
    return { size, rows };
  }, [pairingQrPayload]);

  const combinedReport = useMemo(
    () =>
      buildCombinedVenueReport(
        activeVenueName,
        activePairingCode,
        tally,
        backups
      ),
    [activeVenueName, activePairingCode, tally, backups]
  );

  const handleSaveVenue = async () => {
    const cleanCode =
      pairingCodeInput.trim().toUpperCase() || generateVenuePairingCode();
    const cleanName = venueNameInput.trim() || 'NZ Licensed Venue';
    setPairingCodeInput(cleanCode);
    setVenueNameInput(cleanName);
    await onSaveVenueSetup(cleanName, cleanCode);
    setStatusBanner(`Venue saved: ${cleanName} (${cleanCode})`);
    setTimeout(() => setStatusBanner(''), 3000);
  };

  const handleSaveOverridePin = async () => {
    const cleaned = overridePinInput.replace(/\D/g, '');
    if (cleaned.length < 4 || cleaned.length > 6) {
      setStatusBanner('Override PIN must be 4–6 digits.');
      return;
    }
    await onUpdateSettings({ ...settings, overridePin: cleaned });
    setStatusBanner('Duty Manager Device Override PIN updated.');
    setTimeout(() => setStatusBanner(''), 3000);
  };

  const handleImportStaffSync = async (rawPayload: string = importJson) => {
    const parsed = parseStaffShiftSyncPayload(rawPayload);
    if (!parsed) {
      setStatusBanner('Invalid staff shift sync payload.');
      return;
    }
    await onImportStaffShift(parsed);
    setImportJson('');
    setScanningStaffQr(false);
    setStatusBanner(
      `Combined shift from ${parsed.staffName} (${parsed.totalScanned} scans).`
    );
    setTimeout(() => setStatusBanner(''), 3500);
  };

  const handleStaffShiftQrScanned = (scan: BarcodeScanningResult) => {
    if (!scan.data || !scanningStaffQr) return;
    if (scan.data.includes('vetoid_shift_sync_v1')) {
      setScanningStaffQr(false);
      handleImportStaffSync(scan.data);
    }
  };

  const qrPx = 196;

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <SafeAreaView style={styles.backdrop}>
        <View style={styles.sheet}>
          <View style={styles.header}>
            <Text style={styles.title}>ADMIN SETTINGS &amp; VENUE REPORTS</Text>
            <Pressable onPress={onClose} style={styles.closeBtn}>
              <Text style={styles.closeText}>DONE</Text>
            </Pressable>
          </View>

          <ScrollView contentContainerStyle={styles.scroll}>
            {statusBanner ? (
              <View style={styles.banner}>
                <Text style={styles.bannerText}>{statusBanner}</Text>
              </View>
            ) : null}

            {/* Duty Manager Exclusive Venue Setup */}
            <Text style={styles.sectionLabel}>
              VENUE SETUP &amp; PAIRING CODE (DUTY MANAGER ONLY)
            </Text>
            {isDutyManagerAuthorized ? (
              <View style={styles.card}>
                <TextInput
                  style={styles.input}
                  placeholder="Venue Name (e.g. The Harbour Bar)"
                  placeholderTextColor="#6B7280"
                  value={venueNameInput}
                  onChangeText={setVenueNameInput}
                />
                <View style={styles.row}>
                  <TextInput
                    style={[styles.input, { flex: 1 }]}
                    placeholder="Pairing Code (e.g. NZ-7429)"
                    placeholderTextColor="#6B7280"
                    autoCapitalize="characters"
                    value={pairingCodeInput}
                    onChangeText={setPairingCodeInput}
                  />
                  <Pressable
                    style={styles.secondaryBtn}
                    onPress={() => setPairingCodeInput(generateVenuePairingCode())}
                  >
                    <Text style={styles.secondaryText}>NEW CODE</Text>
                  </Pressable>
                </View>
                <Pressable style={styles.primaryBtn} onPress={handleSaveVenue}>
                  <Text style={styles.primaryText}>SAVE VENUE &amp; GENERATE QR</Text>
                </Pressable>

                {qrMatrix && (
                  <View style={styles.qrBlock}>
                    <Text style={styles.qrTitle}>
                      STAFF LAUNCH PAIRING QR ({activePairingCode})
                    </Text>
                    <View style={styles.qrFrame}>
                      <View style={{ width: qrPx, height: qrPx }}>
                        {qrMatrix.rows.map((row, rIdx) => (
                          <View
                            key={rIdx}
                            style={{
                              flexDirection: 'row',
                              height: qrPx / qrMatrix.size,
                            }}
                          >
                            {row.map((dark, cIdx) => (
                              <View
                                key={cIdx}
                                style={{
                                  width: qrPx / qrMatrix.size,
                                  height: qrPx / qrMatrix.size,
                                  backgroundColor: dark ? '#000000' : '#FFFFFF',
                                }}
                              />
                            ))}
                          </View>
                        ))}
                      </View>
                    </View>
                    <Text style={styles.qrSub}>
                      Have door/bar staff scan this QR on app launch to pair with {activeVenueName}.
                    </Text>
                  </View>
                )}
              </View>
            ) : (
              <View style={styles.lockedCard}>
                <Text style={styles.lockedTitle}>DUTY MANAGER PROFILE REQUIRED</Text>
                <Text style={styles.lockedSub}>
                  Only a Duty Manager (or Device Override PIN) can create or modify Venue
                  Setup and Pairing Codes.
                </Text>
              </View>
            )}

            {/* Device Override PIN */}
            <Text style={styles.sectionLabel}>DUTY MANAGER DEVICE OVERRIDE PIN</Text>
            <View style={styles.card}>
              <Text style={styles.helper}>
                Allows Duty Managers to override any staff device PIN and access Admin
                Settings &amp; Venue Reports.
              </Text>
              <View style={styles.row}>
                <TextInput
                  style={[styles.input, { flex: 1 }]}
                  placeholder="4–6 digit Override PIN"
                  placeholderTextColor="#6B7280"
                  keyboardType="number-pad"
                  secureTextEntry={true}
                  maxLength={6}
                  value={overridePinInput}
                  onChangeText={setOverridePinInput}
                />
                <Pressable style={styles.secondaryBtn} onPress={handleSaveOverridePin}>
                  <Text style={styles.secondaryText}>UPDATE PIN</Text>
                </Pressable>
              </View>
            </View>

            {/* Venue Policy & Capacity */}
            <Text style={styles.sectionLabel}>VENUE POLICY (AGE &amp; CAPACITY)</Text>
            <View style={styles.chipRow}>
              {AGE_POLICY_OPTIONS.map((age) => {
                const active = settings.minimumAge === age;
                return (
                  <Pressable
                    key={age}
                    style={[styles.chip, active && styles.chipActive]}
                    onPress={() => onUpdateSettings({ ...settings, minimumAge: age })}
                  >
                    <Text style={[styles.chipText, active && styles.chipTextActive]}>
                      R{age}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
            <View style={styles.chipRow}>
              {CAPACITY_OPTIONS.map((cap) => {
                const active = settings.venueCapacity === cap;
                return (
                  <Pressable
                    key={cap}
                    style={[styles.chip, active && styles.chipActive]}
                    onPress={() => onUpdateSettings({ ...settings, venueCapacity: cap })}
                  >
                    <Text style={[styles.chipText, active && styles.chipTextActive]}>
                      CAP {cap}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            {/* Combined Venue End-of-Shift Report */}
            <Text style={styles.sectionLabel}>
              COMBINED VENUE REPORT ({combinedReport.pairingCode})
            </Text>
            <View style={styles.card}>
              <Text style={styles.reportHead}>
                {combinedReport.venueName} • {combinedReport.shiftCount} Shift(s) Combined
              </Text>
              <Text style={styles.reportTotals}>
                Total: {combinedReport.totals.totalScanned} | Pass:{' '}
                {combinedReport.totals.pass18Plus} | Under Age:{' '}
                {combinedReport.totals.under18} | Exp: {combinedReport.totals.expired} |
                Peak: {combinedReport.totals.peakHeadcount}
              </Text>

              {combinedReport.staffBreakdown.map((row, idx) => (
                <Text key={idx} style={styles.breakdownRow} numberOfLines={1}>
                  • {row.staffName} ({row.staffRole}): {row.totalScanned} scans ({row.pass18Plus} pass)
                </Text>
              ))}

              <View style={styles.row}>
                <Pressable
                  style={[styles.primaryBtn, { flex: 1 }]}
                  onPress={() => exportCombinedVenueReportCsv(combinedReport)}
                >
                  <Text style={styles.primaryText}>EXPORT VENUE CSV</Text>
                </Pressable>
                <Pressable
                  style={[styles.secondaryBtn, { flex: 1 }]}
                  onPress={() => printCombinedVenueReport(combinedReport)}
                >
                  <Text style={styles.secondaryText}>PRINT REPORT</Text>
                </Pressable>
              </View>

              {/* Combine Staff Shift Sync via Live QR Scanner or JSON */}
              <Text style={styles.helper}>
                Scan a staff device&apos;s End-of-Shift Sync QR (or paste Sync JSON) to combine into this master venue report:
              </Text>
              {scanningStaffQr && Platform.OS !== 'web' ? (
                <View style={styles.qrScannerBox}>
                  {permission?.granted ? (
                    <CameraView
                      style={StyleSheet.absoluteFill}
                      facing="back"
                      barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
                      onBarcodeScanned={handleStaffShiftQrScanned}
                    />
                  ) : (
                    <Pressable style={styles.primaryBtn} onPress={requestPermission}>
                      <Text style={styles.primaryText}>ALLOW CAMERA FOR SHIFT QR</Text>
                    </Pressable>
                  )}
                  <Pressable
                    style={styles.cancelScanBtn}
                    onPress={() => setScanningStaffQr(false)}
                  >
                    <Text style={styles.cancelScanText}>CANCEL QR SCAN</Text>
                  </Pressable>
                </View>
              ) : (
                Platform.OS !== 'web' && (
                  <Pressable
                    style={styles.scanStaffQrBtn}
                    onPress={() => {
                      if (!permission?.granted) requestPermission();
                      setScanningStaffQr(true);
                    }}
                  >
                    <Text style={styles.scanStaffQrText}>SCAN STAFF SHIFT SYNC QR</Text>
                  </Pressable>
                )
              )}
              <TextInput
                style={styles.input}
                placeholder='Or paste staff shift sync JSON...'
                placeholderTextColor="#6B7280"
                value={importJson}
                onChangeText={setImportJson}
              />
              <Pressable
                style={styles.secondaryBtn}
                onPress={() => handleImportStaffSync(importJson)}
              >
                <Text style={styles.secondaryText}>COMBINE STAFF SHIFT DATA</Text>
              </Pressable>
            </View>
          </ScrollView>
        </View>
      </SafeAreaView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.94)',
    justifyContent: 'flex-end',
  },
  sheet: {
    maxHeight: '94%',
    backgroundColor: '#0A0D12',
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    borderTopWidth: 1,
    borderColor: 'rgba(255,255,255,0.14)',
    padding: 20,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  title: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '900',
    letterSpacing: 0.6,
  },
  closeBtn: {
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  closeText: {
    color: '#00C4FF',
    fontSize: 15,
    fontWeight: '800',
  },
  scroll: {
    gap: 12,
    paddingBottom: 32,
  },
  banner: {
    backgroundColor: 'rgba(0,255,136,0.16)',
    borderWidth: 1,
    borderColor: '#00FF88',
    borderRadius: 10,
    padding: 10,
  },
  bannerText: {
    color: '#00FF88',
    fontSize: 13,
    fontWeight: '800',
    textAlign: 'center',
  },
  sectionLabel: {
    color: '#00C4FF',
    fontSize: 12,
    fontWeight: '900',
    letterSpacing: 0.9,
    marginTop: 4,
  },
  card: {
    backgroundColor: '#131820',
    borderRadius: 14,
    padding: 14,
    gap: 10,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  lockedCard: {
    backgroundColor: '#1A1215',
    borderRadius: 14,
    padding: 14,
    gap: 4,
    borderWidth: 1,
    borderColor: 'rgba(255,107,107,0.35)',
  },
  lockedTitle: {
    color: '#FF6B6B',
    fontSize: 13,
    fontWeight: '900',
  },
  lockedSub: {
    color: '#D1D5DB',
    fontSize: 13,
  },
  input: {
    backgroundColor: '#0A0D12',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.16)',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 11,
    color: '#FFFFFF',
    fontSize: 15,
  },
  row: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
  },
  primaryBtn: {
    backgroundColor: '#00C4FF',
    borderRadius: 12,
    paddingVertical: 13,
    paddingHorizontal: 12,
    alignItems: 'center',
  },
  primaryText: {
    color: '#000000',
    fontSize: 13,
    fontWeight: '900',
    letterSpacing: 0.5,
  },
  secondaryBtn: {
    backgroundColor: '#1B2230',
    borderWidth: 1,
    borderColor: '#00C4FF',
    borderRadius: 12,
    paddingVertical: 13,
    paddingHorizontal: 12,
    alignItems: 'center',
  },
  secondaryText: {
    color: '#00C4FF',
    fontSize: 13,
    fontWeight: '900',
  },
  qrBlock: {
    alignItems: 'center',
    gap: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.08)',
  },
  qrTitle: {
    color: '#00FF88',
    fontSize: 13,
    fontWeight: '900',
  },
  qrFrame: {
    backgroundColor: '#FFFFFF',
    padding: 12,
    borderRadius: 14,
  },
  qrSub: {
    color: '#9CA3AF',
    fontSize: 12,
    textAlign: 'center',
  },
  helper: {
    color: '#9CA3AF',
    fontSize: 12,
    lineHeight: 18,
  },
  chipRow: {
    flexDirection: 'row',
    gap: 8,
  },
  chip: {
    flex: 1,
    paddingVertical: 11,
    borderRadius: 10,
    backgroundColor: '#1B2230',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
    alignItems: 'center',
  },
  chipActive: {
    backgroundColor: '#00C4FF',
    borderColor: '#00C4FF',
  },
  chipText: {
    color: '#D1D5DB',
    fontSize: 13,
    fontWeight: '800',
  },
  chipTextActive: {
    color: '#000000',
    fontWeight: '900',
  },
  reportHead: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '900',
  },
  reportTotals: {
    color: '#00FF88',
    fontSize: 13,
    fontWeight: '700',
  },
  breakdownRow: {
    color: '#D1D5DB',
    fontSize: 13,
  },
  scanStaffQrBtn: {
    backgroundColor: 'rgba(0,255,136,0.16)',
    borderWidth: 1,
    borderColor: '#00FF88',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
  },
  scanStaffQrText: {
    color: '#00FF88',
    fontSize: 13,
    fontWeight: '900',
    letterSpacing: 0.6,
  },
  qrScannerBox: {
    height: 220,
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: '#000000',
    justifyContent: 'flex-end',
    padding: 12,
  },
  cancelScanBtn: {
    backgroundColor: 'rgba(0,0,0,0.78)',
    borderRadius: 10,
    paddingVertical: 10,
    alignItems: 'center',
  },
  cancelScanText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '800',
  },
});
