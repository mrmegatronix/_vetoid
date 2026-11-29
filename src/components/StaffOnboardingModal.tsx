import React, { useEffect, useState } from 'react';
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
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  generateVenuePairingCode,
  parseVenuePairingQrPayload,
  VenuePairingPayload,
} from '../storage/venueReportStore';
import { STAFF_ROLES, StaffRole } from '../types/verification';

interface StaffOnboardingModalProps {
  visible: boolean;
  initialStaffName: string;
  initialStaffRole: StaffRole;
  initialVenueName: string;
  initialPairingCode: string;
  onComplete: (result: {
    staffName: string;
    staffRole: StaffRole;
    venueName: string;
    venuePairingCode: string;
    minimumAge?: number;
    venueCapacity?: number;
  }) => void;
}

export const StaffOnboardingModal: React.FC<StaffOnboardingModalProps> = ({
  visible,
  initialStaffName,
  initialStaffRole,
  initialVenueName,
  initialPairingCode,
  onComplete,
}) => {
  const [permission, requestPermission] = useCameraPermissions();
  const [staffName, setStaffName] = useState(initialStaffName);
  const [staffRole, setStaffRole] = useState<StaffRole>(initialStaffRole);
  const [venueName, setVenueName] = useState(initialVenueName);
  const [pairingCode, setPairingCode] = useState(initialPairingCode);
  const [pairedMeta, setPairedMeta] = useState<VenuePairingPayload | null>(null);
  const [scanningQr, setScanningQr] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (visible) {
      setStaffName(initialStaffName);
      setStaffRole(initialStaffRole);
      setVenueName(initialVenueName);
      setPairingCode(initialPairingCode);
      setScanningQr(false);
      setErrorMsg('');
    }
  }, [visible, initialStaffName, initialStaffRole, initialVenueName, initialPairingCode]);

  const isDutyManager = staffRole === 'Duty Manager';

  const handleQrScanned = (scan: BarcodeScanningResult) => {
    if (!scan.data) return;
    const parsed = parseVenuePairingQrPayload(scan.data);
    if (parsed) {
      setPairedMeta(parsed);
      setVenueName(parsed.venueName);
      setPairingCode(parsed.pairingCode);
      setScanningQr(false);
      setErrorMsg('');
    }
  };

  const handleStartShift = () => {
    if (!staffName.trim()) {
      setErrorMsg('Enter your staff name to start shift.');
      return;
    }

    let finalVenueName = venueName.trim();
    let finalCode = pairingCode.trim().toUpperCase();

    if (isDutyManager && !finalCode) {
      finalCode = generateVenuePairingCode();
      finalVenueName = finalVenueName || 'NZ Licensed Venue';
    }

    onComplete({
      staffName: staffName.trim(),
      staffRole,
      venueName: finalVenueName,
      venuePairingCode: finalCode,
      minimumAge: pairedMeta?.minimumAge,
      venueCapacity: pairedMeta?.venueCapacity,
    });
  };

  return (
    <Modal visible={visible} animationType="fade" transparent={false}>
      <SafeAreaView style={styles.root}>
        <ScrollView contentContainerStyle={styles.container}>
          <View style={styles.eyebrowPill}>
            <Text style={styles.eyebrowText}>VetoID • SHIFT SIGN-IN</Text>
          </View>
          <Text style={styles.title}>Staff Check-In &amp; Venue Pairing</Text>
          <Text style={styles.sub}>
            Enter your name and position. Scan the Duty Manager&apos;s Venue Pairing QR to
            combine end-of-shift venue totals.
          </Text>

          {/* Staff Name */}
          <Text style={styles.label}>STAFF NAME</Text>
          <TextInput
            style={styles.input}
            placeholder="e.g. Nikko / Sarah"
            placeholderTextColor="#6B7280"
            value={staffName}
            onChangeText={(t) => {
              setStaffName(t);
              setErrorMsg('');
            }}
          />

          {/* Staff Position */}
          <Text style={styles.label}>POSITION</Text>
          <View style={styles.roleGrid}>
            {STAFF_ROLES.map((role) => {
              const active = staffRole === role;
              return (
                <Pressable
                  key={role}
                  style={[styles.roleBtn, active && styles.roleBtnActive]}
                  onPress={() => setStaffRole(role)}
                >
                  <Text
                    style={[styles.roleBtnText, active && styles.roleBtnTextActive]}
                    numberOfLines={1}
                  >
                    {role}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          {/* Venue Pairing Section */}
          <Text style={styles.label}>
            {isDutyManager ? 'DUTY MANAGER VENUE SETUP / PAIRING' : 'PAIR WITH VENUE QR CODE'}
          </Text>

          <View style={styles.pairCard}>
            {scanningQr && Platform.OS !== 'web' ? (
              <View style={styles.qrCamBox}>
                {permission?.granted ? (
                  <CameraView
                    style={StyleSheet.absoluteFill}
                    facing="back"
                    barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
                    onBarcodeScanned={handleQrScanned}
                  />
                ) : (
                  <Pressable style={styles.scanQrBtn} onPress={requestPermission}>
                    <Text style={styles.scanQrBtnText}>ALLOW CAMERA FOR QR</Text>
                  </Pressable>
                )}
                <Pressable
                  style={styles.cancelScanBtn}
                  onPress={() => setScanningQr(false)}
                >
                  <Text style={styles.cancelScanText}>CANCEL QR SCAN</Text>
                </Pressable>
              </View>
            ) : (
              <>
                {Platform.OS !== 'web' && (
                  <Pressable
                    style={styles.scanQrBtn}
                    onPress={() => {
                      if (!permission?.granted) {
                        requestPermission();
                      }
                      setScanningQr(true);
                    }}
                  >
                    <Text style={styles.scanQrBtnText}>
                      SCAN VENUE QR FROM DUTY MANAGER
                    </Text>
                  </Pressable>
                )}

                {isDutyManager ? (
                  <>
                    <TextInput
                      style={styles.input}
                      placeholder="Venue Name (Duty Manager only)"
                      placeholderTextColor="#6B7280"
                      value={venueName}
                      onChangeText={setVenueName}
                    />
                    <View style={styles.codeRow}>
                      <TextInput
                        style={[styles.input, { flex: 1 }]}
                        placeholder="Pairing Code (e.g. NZ-4829)"
                        placeholderTextColor="#6B7280"
                        autoCapitalize="characters"
                        value={pairingCode}
                        onChangeText={setPairingCode}
                      />
                      <Pressable
                        style={styles.genBtn}
                        onPress={() => setPairingCode(generateVenuePairingCode())}
                      >
                        <Text style={styles.genBtnText}>NEW</Text>
                      </Pressable>
                    </View>
                  </>
                ) : (
                  <>
                    <Text style={styles.helper}>
                      Scan the Duty Manager&apos;s Venue QR code, or type the venue pairing
                      code below:
                    </Text>
                    <TextInput
                      style={styles.input}
                      placeholder="Venue Pairing Code (e.g. NZ-4829)"
                      placeholderTextColor="#6B7280"
                      autoCapitalize="characters"
                      value={pairingCode}
                      onChangeText={setPairingCode}
                    />
                    {venueName ? (
                      <Text style={styles.pairedBadge}>
                        Paired Venue: {venueName} ({pairingCode})
                      </Text>
                    ) : null}
                  </>
                )}
              </>
            )}
          </View>

          {errorMsg ? <Text style={styles.errorText}>{errorMsg}</Text> : null}

          <Pressable style={styles.startBtn} onPress={handleStartShift}>
            <Text style={styles.startBtnText}>START SHIFT SCANNER</Text>
          </Pressable>
        </ScrollView>
      </SafeAreaView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#000000',
  },
  container: {
    padding: 22,
    gap: 12,
    maxWidth: 560,
    width: '100%',
    alignSelf: 'center',
    paddingBottom: 40,
  },
  eyebrowPill: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(0,196,255,0.16)',
    borderWidth: 1,
    borderColor: '#00C4FF',
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 5,
  },
  eyebrowText: {
    color: '#00C4FF',
    fontSize: 12,
    fontWeight: '900',
    letterSpacing: 0.8,
  },
  title: {
    color: '#FFFFFF',
    fontSize: 26,
    fontWeight: '900',
  },
  sub: {
    color: '#9CA3AF',
    fontSize: 14,
    lineHeight: 20,
  },
  label: {
    color: '#00C4FF',
    fontSize: 12,
    fontWeight: '900',
    letterSpacing: 0.9,
    marginTop: 6,
  },
  input: {
    backgroundColor: '#131820',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.16)',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 13,
    color: '#FFFFFF',
    fontSize: 16,
  },
  roleGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    justifyContent: 'space-between',
  },
  roleBtn: {
    width: '48.2%',
    minHeight: 52,
    borderRadius: 12,
    backgroundColor: '#131820',
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.12)',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 8,
  },
  roleBtnActive: {
    backgroundColor: '#00C4FF',
    borderColor: '#00C4FF',
  },
  roleBtnText: {
    color: '#D1D5DB',
    fontSize: 14,
    fontWeight: '800',
  },
  roleBtnTextActive: {
    color: '#000000',
    fontWeight: '900',
  },
  pairCard: {
    backgroundColor: '#0D121B',
    borderRadius: 16,
    padding: 14,
    gap: 10,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
  },
  scanQrBtn: {
    backgroundColor: 'rgba(0,255,136,0.16)',
    borderWidth: 1,
    borderColor: '#00FF88',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
  },
  scanQrBtnText: {
    color: '#00FF88',
    fontSize: 13,
    fontWeight: '900',
    letterSpacing: 0.6,
  },
  qrCamBox: {
    height: 220,
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: '#000000',
    justifyContent: 'flex-end',
    padding: 12,
  },
  cancelScanBtn: {
    backgroundColor: 'rgba(0,0,0,0.75)',
    borderRadius: 10,
    paddingVertical: 10,
    alignItems: 'center',
  },
  cancelScanText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '800',
  },
  codeRow: {
    flexDirection: 'row',
    gap: 8,
  },
  genBtn: {
    backgroundColor: '#1B2230',
    borderWidth: 1,
    borderColor: '#00C4FF',
    borderRadius: 12,
    paddingHorizontal: 16,
    justifyContent: 'center',
  },
  genBtnText: {
    color: '#00C4FF',
    fontSize: 13,
    fontWeight: '900',
  },
  helper: {
    color: '#9CA3AF',
    fontSize: 13,
    lineHeight: 19,
  },
  pairedBadge: {
    color: '#00FF88',
    fontSize: 13,
    fontWeight: '800',
  },
  errorText: {
    color: '#FF6B6B',
    fontSize: 14,
    fontWeight: '700',
  },
  startBtn: {
    marginTop: 8,
    minHeight: 60,
    borderRadius: 14,
    backgroundColor: '#00C4FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  startBtnText: {
    color: '#000000',
    fontSize: 17,
    fontWeight: '900',
    letterSpacing: 1,
  },
});
