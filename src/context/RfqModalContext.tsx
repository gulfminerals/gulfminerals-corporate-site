import { createContext, useCallback, useContext, useState, type ReactNode } from 'react';
import type { RequirementTypeId } from '../data/quotationOptions';

export interface RfqOpenOptions {
  type?: RequirementTypeId;
  product?: string | null;
  category?: string | null;
}

interface RfqModalContextValue {
  isOpen: boolean;
  initialOptions: RfqOpenOptions;
  openCount: number;
  openRfq: (options?: RfqOpenOptions) => void;
  closeRfq: () => void;
}

const RfqModalContext = createContext<RfqModalContextValue | null>(null);

export function RfqModalProvider({ children }: { children: ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const [initialOptions, setInitialOptions] = useState<RfqOpenOptions>({});
  const [openCount, setOpenCount] = useState(0);

  const openRfq = useCallback((options: RfqOpenOptions = {}) => {
    setInitialOptions(options);
    setOpenCount((c) => c + 1);
    setIsOpen(true);
  }, []);

  const closeRfq = useCallback(() => {
    setIsOpen(false);
  }, []);

  return (
    <RfqModalContext.Provider
      value={{ isOpen, initialOptions, openCount, openRfq, closeRfq }}
    >
      {children}
    </RfqModalContext.Provider>
  );
}

export function useRfqModal(): RfqModalContextValue {
  const ctx = useContext(RfqModalContext);
  if (!ctx) {
    throw new Error('useRfqModal must be used inside RfqModalProvider');
  }
  return ctx;
}
