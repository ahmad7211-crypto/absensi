import React, { useState, useEffect, useRef } from 'react';
import { Html5QrcodeScanner } from 'html5-qrcode';
import { processScanCode, getSiswa, getGuru, getTodayDate } from '../lib/storage';
import { playSuccessBeep, playErrorBeep } from '../lib/audio';
import { ScanResult } from '../types';
import { QrCode, Radio, Camera, CheckCircle2, XCircle, Volume2, Send, X, RefreshCw, Zap } from 'lucide-react';

interface ScannerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onScanSuccessCallback?: () => void;
}

export const ScannerModal: React.FC<ScannerModalProps> = ({ isOpen, onClose, onScanSuccessCallback }) => {
  const [manualCode, setManualCode] = useState('');
  const [scanResult, setScanResult] = useState<ScanResult | null>(null);
  const [scanHistory, setScanHistory] = useState<ScanResult[]>([]);
  const [activeTab, setActiveTab] = useState<'camera' | 'rfid' | 'quick'>('camera');
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [isCameraActive, setIsCameraActive] = useState(false);

  const inputRef = useRef<HTMLInputElement>(null);
  const scannerRef = useRef<Html5QrcodeScanner | null>(null);

  // Sample codes for quick demo scan
  const sampleStudents = getSiswa().slice(0, 5);
  const sampleTeachers = getGuru().slice(0, 3);

  useEffect(() => {
    if (!isOpen) {
      if (scannerRef.current) {
        scannerRef.current.clear().catch(() => {});
        scannerRef.current = null;
      }
      setIsCameraActive(false);
      return;
    }

    // Auto-focus input when in RFID tab
    if (activeTab === 'rfid' && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isOpen, activeTab]);

  // Handle Camera Scanner Initialization
  useEffect(() => {
    if (isOpen && activeTab === 'camera' && !scannerRef.current) {
      setCameraError(null);
      try {
        const scanner = new Html5QrcodeScanner(
          'qr-reader',
          { fps: 10, qrbox: { width: 250, height: 250 }, rememberLastUsedCamera: true },
          /* verbose= */ false
        );

        scanner.render(
          (decodedText) => {
            handleCodeScanned(decodedText);
          },
          (errorMessage) => {
            // Ignore frame scan errors
          }
        );

        scannerRef.current = scanner;
        setIsCameraActive(true);
      } catch (err: unknown) {
        console.error('Camera Scanner Error:', err);
        setCameraError('Kamera tidak dapat diakses atau diblokir. Silakan gunakan metode RFID atau Quick Test.');
      }
    }

    return () => {
      if (scannerRef.current) {
        scannerRef.current.clear().catch(() => {});
        scannerRef.current = null;
      }
    };
  }, [isOpen, activeTab]);

  const handleCodeScanned = (code: string) => {
    if (!code || code.trim() === '') return;

    const res = processScanCode(code, 'Scanner Portal');
    setScanResult(res);
    setScanHistory((prev) => [res, ...prev.slice(0, 9)]);

    if (res.success) {
      playSuccessBeep();
    } else {
      playErrorBeep();
    }

    setManualCode('');

    if (onScanSuccessCallback) {
      onScanSuccessCallback();
    }
  };

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleCodeScanned(manualCode);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/80 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white w-full max-w-3xl rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white p-4 sm:p-6 flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-blue-600/30 rounded-xl border border-blue-400/30 text-blue-400">
              <QrCode className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-lg font-bold">Portal Presensi Scanner (QR & RFID)</h2>
              <p className="text-xs text-slate-400">Scan QR Code Siswa/Guru atau Tap RFID Card pada reader</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-slate-800 rounded-xl text-slate-400 hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Switcher */}
        <div className="flex border-b border-slate-200 bg-slate-50 px-6 pt-3 gap-2">
          <button
            onClick={() => setActiveTab('camera')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-t-xl text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'camera'
                ? 'bg-white text-blue-700 border-t-2 border-blue-600 shadow-xs'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <Camera className="w-4 h-4" />
            <span>Kamera QR Scanner</span>
          </button>

          <button
            onClick={() => setActiveTab('rfid')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-t-xl text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'rfid'
                ? 'bg-white text-blue-700 border-t-2 border-blue-600 shadow-xs'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <Radio className="w-4 h-4" />
            <span>RFID Reader / Manual Code</span>
          </button>

          <button
            onClick={() => setActiveTab('quick')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-t-xl text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'quick'
                ? 'bg-white text-blue-700 border-t-2 border-blue-600 shadow-xs'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <Zap className="w-4 h-4 text-amber-500" />
            <span>Quick Test Scan</span>
          </button>
        </div>

        {/* Body Content */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1 bg-slate-50/50">
          
          {/* CAMERA TAB */}
          {activeTab === 'camera' && (
            <div className="flex flex-col items-center justify-center min-h-[280px]">
              {cameraError ? (
                <div className="bg-amber-50 border border-amber-200 rounded-2xl p-6 text-center max-w-md">
                  <Camera className="w-10 h-10 text-amber-500 mx-auto mb-2" />
                  <p className="text-sm font-semibold text-amber-900 mb-2">{cameraError}</p>
                  <p className="text-xs text-amber-700 mb-4">Gunakan tab RFID / Manual Code atau Quick Test Scan untuk menguji sistem.</p>
                  <button
                    onClick={() => setActiveTab('quick')}
                    className="bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold px-4 py-2 rounded-lg cursor-pointer"
                  >
                    Buka Quick Test Scan
                  </button>
                </div>
              ) : (
                <div className="w-full max-w-sm bg-white rounded-2xl p-3 border border-slate-200 shadow-xs">
                  <div id="qr-reader" className="overflow-hidden rounded-xl"></div>
                </div>
              )}
            </div>
          )}

          {/* RFID & MANUAL TAB */}
          {activeTab === 'rfid' && (
            <div className="max-w-md mx-auto space-y-4 text-center py-4">
              <div className="p-4 bg-indigo-50 border border-indigo-100 rounded-2xl text-indigo-900">
                <Radio className="w-8 h-8 text-indigo-600 mx-auto mb-2 animate-pulse" />
                <h3 className="font-bold text-sm">Mode Sensor RFID Card & Manual Input</h3>
                <p className="text-xs text-indigo-700 mt-1">
                  Tempelkan kartu RFID pada reader USB atau ketikkan NIS / NIP / Kode RFID secara manual di bawah.
                </p>
              </div>

              <form onSubmit={handleManualSubmit} className="flex gap-2">
                <input
                  ref={inputRef}
                  type="text"
                  value={manualCode}
                  onChange={(e) => setManualCode(e.target.value)}
                  placeholder="Contoh: 20241001 atau RF-10001"
                  className="flex-1 bg-white border border-slate-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono"
                  autoFocus
                />
                <button
                  type="submit"
                  className="bg-blue-600 hover:bg-blue-700 text-white font-bold px-5 py-2.5 rounded-xl text-xs shadow-xs transition-all cursor-pointer"
                >
                  Scan Kode
                </button>
              </form>
            </div>
          )}

          {/* QUICK TEST SCAN TAB */}
          {activeTab === 'quick' && (
            <div className="space-y-4">
              <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-800">
                ⚡ <strong>Quick Test Mode:</strong> Klik salah satu sampel kartu siswa atau guru di bawah ini untuk mensimulasikan pemindaian QR / RFID secara langsung.
              </div>

              <div>
                <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Sampel Siswa:</h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {sampleStudents.map((s) => (
                    <button
                      key={s.id}
                      onClick={() => handleCodeScanned(s.nis)}
                      className="flex items-center justify-between p-3 bg-white hover:bg-blue-50 border border-slate-200 hover:border-blue-300 rounded-xl text-left transition-all group cursor-pointer"
                    >
                      <div>
                        <div className="text-xs font-bold text-slate-800 group-hover:text-blue-700">{s.nama}</div>
                        <div className="text-[11px] text-slate-500 font-mono">NIS: {s.nis} | RFID: {s.rfid_code}</div>
                      </div>
                      <span className="text-[10px] font-bold bg-slate-100 group-hover:bg-blue-600 group-hover:text-white px-2 py-1 rounded-lg">
                        Tap Scan
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Sampel Guru:</h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {sampleTeachers.map((g) => (
                    <button
                      key={g.id}
                      onClick={() => handleCodeScanned(g.nip)}
                      className="flex items-center justify-between p-3 bg-white hover:bg-indigo-50 border border-slate-200 hover:border-indigo-300 rounded-xl text-left transition-all group cursor-pointer"
                    >
                      <div>
                        <div className="text-xs font-bold text-slate-800 group-hover:text-indigo-700">{g.nama}</div>
                        <div className="text-[11px] text-slate-500 font-mono">NIP: {g.nip}</div>
                      </div>
                      <span className="text-[10px] font-bold bg-slate-100 group-hover:bg-indigo-600 group-hover:text-white px-2 py-1 rounded-lg">
                        Tap Scan
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* LATEST SCAN RESULT BANNER */}
          {scanResult && (
            <div
              className={`p-4 rounded-2xl border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 animate-in fade-in slide-in-from-top-2 duration-200 ${
                scanResult.success
                  ? scanResult.status === 'Terlambat'
                    ? 'bg-amber-50 border-amber-300 text-amber-950'
                    : 'bg-emerald-50 border-emerald-300 text-emerald-950'
                  : 'bg-rose-50 border-rose-300 text-rose-950'
              }`}
            >
              <div className="flex items-center gap-3">
                {scanResult.success ? (
                  <CheckCircle2 className={`w-8 h-8 shrink-0 ${scanResult.status === 'Terlambat' ? 'text-amber-600' : 'text-emerald-600'}`} />
                ) : (
                  <XCircle className="w-8 h-8 text-rose-600 shrink-0" />
                )}
                <div>
                  <div className="font-bold text-sm">{scanResult.message}</div>
                  {scanResult.personName && (
                    <div className="text-xs font-medium opacity-90 mt-0.5">
                      Subjek: <strong>{scanResult.personName}</strong> ({scanResult.personRole} - {scanResult.detailClass}) | Waktu: <strong>{scanResult.time}</strong>
                    </div>
                  )}
                </div>
              </div>

              {/* Simulated WhatsApp notification badge */}
              {scanResult.waSent && scanResult.success && (
                <div className="bg-emerald-600 text-white px-3 py-1.5 rounded-xl text-[11px] font-bold flex items-center gap-1.5 shrink-0 shadow-xs">
                  <Send className="w-3.5 h-3.5" />
                  <span>Notif WA Terkirim</span>
                </div>
              )}
            </div>
          )}

          {/* RECENT SCAN HISTORY */}
          {scanHistory.length > 0 && (
            <div>
              <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Riwayat Pemindaian Sesi Ini:</h4>
              <div className="space-y-1.5">
                {scanHistory.map((item, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between p-2.5 bg-white border border-slate-200 rounded-xl text-xs"
                  >
                    <div className="flex items-center gap-2">
                      <span
                        className={`w-2 h-2 rounded-full ${
                          item.success ? (item.status === 'Terlambat' ? 'bg-amber-500' : 'bg-emerald-500') : 'bg-rose-500'
                        }`}
                      ></span>
                      <span className="font-semibold text-slate-800">{item.personName || 'Karakter Tidak Dikenal'}</span>
                      <span className="text-slate-400 font-mono text-[11px]">{item.time}</span>
                    </div>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-md ${
                        item.status === 'Hadir'
                          ? 'bg-emerald-100 text-emerald-800'
                          : item.status === 'Terlambat'
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {item.scanType ? `Presensi ${item.scanType}` : 'Gagal'}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

        </div>

        {/* Footer */}
        <div className="p-4 bg-white border-t border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs text-slate-500 font-medium">
            <Volume2 className="w-4 h-4 text-slate-400" />
            <span>Suara Bip Feedback Aktif</span>
          </div>
          <button
            onClick={onClose}
            className="bg-slate-800 hover:bg-slate-900 text-white font-bold px-5 py-2 rounded-xl text-xs cursor-pointer"
          >
            Tutup Scanner
          </button>
        </div>

      </div>
    </div>
  );
};
