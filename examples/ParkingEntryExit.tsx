import React, { useMemo, useState } from 'react';

type VehicleType = 'CAR' | 'MOTORCYCLE' | 'TRUCK';

type ParkingRecord = {
  id: string;
  plate: string;
  vehicleType: VehicleType;
  entryAt: string;
  exitAt?: string;
  totalFee?: number;
};

type Tariff = {
  baseFee: number;
  hourlyFee: number;
};

const defaultTariff: Tariff = {
  baseFee: 60,
  hourlyFee: 35,
};

const calculateParkingFee = (entryAtISO: string, exitAtISO: string, tariff: Tariff): number => {
  const start = new Date(entryAtISO).getTime();
  const end = new Date(exitAtISO).getTime();
  const diffHours = Math.max((end - start) / (1000 * 60 * 60), 0);
  const billableHours = Math.ceil(diffHours);
  return tariff.baseFee + billableHours * tariff.hourlyFee;
};

const capacity = 120;

export const ParkingEntryExit: React.FC = () => {
  const [plate, setPlate] = useState('');
  const [vehicleType, setVehicleType] = useState<VehicleType>('CAR');
  const [records, setRecords] = useState<ParkingRecord[]>([]);

  const activeRecords = useMemo(() => records.filter((r) => !r.exitAt), [records]);
  const availableCapacity = capacity - activeRecords.length;

  const handleEntry = () => {
    if (!plate.trim()) return;

    const newRecord: ParkingRecord = {
      id: crypto.randomUUID(),
      plate: plate.trim().toUpperCase(),
      vehicleType,
      entryAt: new Date().toISOString(),
    };

    setRecords((prev) => [newRecord, ...prev]);
    setPlate('');
  };

  const handleExit = (recordId: string) => {
    const exitAt = new Date().toISOString();

    setRecords((prev) =>
      prev.map((record) => {
        if (record.id !== recordId || record.exitAt) return record;

        const totalFee = calculateParkingFee(record.entryAt, exitAt, defaultTariff);
        return { ...record, exitAt, totalFee };
      }),
    );
  };

  const dailyRevenue = useMemo(
    () => records.filter((r) => r.exitAt).reduce((sum, r) => sum + (r.totalFee ?? 0), 0),
    [records],
  );

  return (
    <div className="space-y-4 rounded-xl bg-white p-4 shadow">
      <h2 className="text-xl font-semibold">Otopark Giriş / Çıkış</h2>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
        <input
          value={plate}
          onChange={(e) => setPlate(e.target.value)}
          className="rounded border px-3 py-2"
          placeholder="Plaka"
        />
        <select
          value={vehicleType}
          onChange={(e) => setVehicleType(e.target.value as VehicleType)}
          className="rounded border px-3 py-2"
        >
          <option value="CAR">Otomobil</option>
          <option value="MOTORCYCLE">Motosiklet</option>
          <option value="TRUCK">Kamyonet</option>
        </select>
        <button onClick={handleEntry} className="rounded bg-blue-600 px-4 py-2 text-white">
          Araç Girişi
        </button>
      </div>

      <div className="grid grid-cols-3 gap-2 text-sm">
        <div className="rounded bg-slate-100 p-3">Aktif Araç: {activeRecords.length}</div>
        <div className="rounded bg-slate-100 p-3">Boş Kapasite: {availableCapacity}</div>
        <div className="rounded bg-slate-100 p-3">Günlük Ciro: {dailyRevenue} TL</div>
      </div>

      <ul className="space-y-2">
        {activeRecords.map((record) => (
          <li key={record.id} className="flex items-center justify-between rounded border p-3">
            <div>
              <div className="font-medium">{record.plate}</div>
              <div className="text-xs text-slate-600">Giriş: {new Date(record.entryAt).toLocaleString()}</div>
            </div>
            <button onClick={() => handleExit(record.id)} className="rounded bg-emerald-600 px-3 py-2 text-white">
              Çıkış Yap
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default ParkingEntryExit;
