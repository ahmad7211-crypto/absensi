import React, { useState, useEffect } from 'react';
import { getSiswa, getGuru, getKelas, getSettings } from '../lib/storage';
import { Siswa, Guru, Kelas } from '../types';
import { Printer, School, Filter, CheckSquare, Square } from 'lucide-react';
import QRCode from 'qrcode';

export const CetakQRView: React.FC = () => {
  const [targetCategory, setTargetCategory] = useState<'siswa' | 'guru'>('siswa');
  const [selectedClassId, setSelectedClassId] = useState<string>('all');
  const [cardDataList, setCardDataList] = useState<{ id: string; name: string; code: string; info: string; qrUrl: string }[]>([]);

  const siswaList = getSiswa();
  const guruList = getGuru();
  const kelasList = getKelas();
  const settings = getSettings();

  useEffect(() => {
    generateCards();
  }, [targetCategory, selectedClassId]);

  const generateCards = async () => {
    const cards: { id: string; name: string; code: string; info: string; qrUrl: string }[] = [];

    if (targetCategory === 'siswa') {
      const filtered = siswaList.filter((s) => selectedClassId === 'all' || s.id_kelas === selectedClassId);
      for (const s of filtered) {
        const k = kelasList.find((c) => c.id === s.id_kelas);
        const qrUrl = await QRCode.toDataURL(s.nis, { width: 180, margin: 1 });
        cards.push({
          id: s.id,
          name: s.nama,
          code: `NIS: ${s.nis}`,
          info: k ? k.nama_kelas : '-',
          qrUrl,
        });
      }
    } else {
      for (const g of guruList) {
        const qrUrl = await QRCode.toDataURL(g.nip, { width: 180, margin: 1 });
        cards.push({
          id: g.id,
          name: g.nama,
          code: `NIP: ${g.nip}`,
          info: g.mata_pelajaran,
          qrUrl,
        });
      }
    }

    setCardDataList(cards);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      
      {/* Top Header - Hidden during print */}
      <div className="print:hidden flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-xs">
        <div>
          <h1 className="text-xl font-extrabold text-slate-900">Cetak Kartu Presensi QR Code</h1>
          <p className="text-xs text-slate-500">Cetak kartu identitas siswa/guru dengan layout grid 4 kolom siap cetak</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={targetCategory}
            onChange={(e) => setTargetCategory(e.target.value as 'siswa' | 'guru')}
            className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold focus:outline-none cursor-pointer"
          >
            <option value="siswa">Siswa Sekolah</option>
            <option value="guru">Guru / Staf Pengajar</option>
          </select>

          {targetCategory === 'siswa' && (
            <select
              value={selectedClassId}
              onChange={(e) => setSelectedClassId(e.target.value)}
              className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold focus:outline-none cursor-pointer"
            >
              <option value="all">Semua Kelas ({siswaList.length})</option>
              {kelasList.map((k) => (
                <option key={k.id} value={k.id}>
                  {k.nama_kelas}
                </option>
              ))}
            </select>
          )}

          <button
            onClick={handlePrint}
            className="bg-blue-600 hover:bg-blue-700 text-white font-bold px-5 py-2 rounded-xl text-xs flex items-center gap-1.5 shadow-xs cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            Cetak Kartu (Print)
          </button>
        </div>
      </div>

      {/* Printable Cards Grid Layout (4 columns) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 print:grid-cols-4 print:gap-3">
        {cardDataList.map((card) => (
          <div
            key={card.id}
            className="bg-white rounded-2xl border-2 border-slate-200 p-4 shadow-sm flex flex-col justify-between text-center relative overflow-hidden break-inside-avoid print:shadow-none print:border-slate-400"
          >
            {/* Card School Header */}
            <div className="border-b border-slate-100 pb-2 mb-2">
              <div className="text-[10px] uppercase font-black text-blue-900 tracking-wider">
                {settings.school_name}
              </div>
              <div className="text-[8px] uppercase font-bold text-slate-400">
                KARTU PRESENSI RESMI
              </div>
            </div>

            {/* QR Image */}
            <div className="my-1">
              <img src={card.qrUrl} alt="QR Code" className="w-28 h-28 mx-auto rounded-lg border p-1" />
            </div>

            {/* Person Details */}
            <div className="pt-1">
              <div className="font-bold text-xs text-slate-900 truncate">{card.name}</div>
              <div className="text-[10px] font-mono text-slate-600 mt-0.5">{card.code}</div>
              <span className="inline-block mt-1 bg-slate-100 text-slate-700 font-bold text-[9px] px-2 py-0.5 rounded-full">
                {card.info}
              </span>
            </div>
          </div>
        ))}
      </div>

    </div>
  );
};
