import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';

export type SectorCode = 'OTOPARK' | 'MARKET' | 'KUYUMCU' | 'BAKKAL';

type SectorConfig = {
  code: SectorCode;
  name: string;
  defaultRoute: string;
  modules: string[];
};

const SECTOR_CONFIGS: Record<SectorCode, SectorConfig> = {
  OTOPARK: {
    code: 'OTOPARK',
    name: 'Otopark',
    defaultRoute: '/app/otopark',
    modules: ['dashboard', 'parking', 'accounting', 'personnel', 'inventory'],
  },
  MARKET: {
    code: 'MARKET',
    name: 'Market',
    defaultRoute: '/app/market',
    modules: ['dashboard', 'barcodeInventory', 'accounting', 'personnel'],
  },
  KUYUMCU: {
    code: 'KUYUMCU',
    name: 'Kuyumcu',
    defaultRoute: '/app/kuyumcu',
    modules: ['dashboard', 'goldInventory', 'accounting', 'personnel'],
  },
  BAKKAL: {
    code: 'BAKKAL',
    name: 'Bakkal',
    defaultRoute: '/app/bakkal',
    modules: ['dashboard', 'inventory', 'accounting', 'personnel'],
  },
};

type SectorContextValue = {
  selectedSector: SectorCode | null;
  sectorConfig: SectorConfig | null;
  setSector: (sector: SectorCode) => void;
  clearSector: () => void;
};

const SectorContext = createContext<SectorContextValue | undefined>(undefined);

const STORAGE_KEY = 'active_sector';

export const SectorProvider: React.FC<React.PropsWithChildren> = ({ children }) => {
  const [selectedSector, setSelectedSector] = useState<SectorCode | null>(null);

  useEffect(() => {
    const persisted = localStorage.getItem(STORAGE_KEY) as SectorCode | null;
    if (persisted && SECTOR_CONFIGS[persisted]) {
      setSelectedSector(persisted);
    }
  }, []);

  const setSector = (sector: SectorCode) => {
    setSelectedSector(sector);
    localStorage.setItem(STORAGE_KEY, sector);
  };

  const clearSector = () => {
    setSelectedSector(null);
    localStorage.removeItem(STORAGE_KEY);
  };

  const value = useMemo(
    () => ({
      selectedSector,
      sectorConfig: selectedSector ? SECTOR_CONFIGS[selectedSector] : null,
      setSector,
      clearSector,
    }),
    [selectedSector],
  );

  return <SectorContext.Provider value={value}>{children}</SectorContext.Provider>;
};

export const useSector = (): SectorContextValue => {
  const ctx = useContext(SectorContext);
  if (!ctx) {
    throw new Error('useSector must be used within SectorProvider');
  }
  return ctx;
};
