"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import type { CmsDatabase } from "@/lib/types";
import { DEFAULT_CMS_DATA } from "@/lib/default-data";

interface CmsContextValue {
  cms: CmsDatabase;
  loading: boolean;
  refreshCms: () => Promise<void>;
  preselectedServices: string[];
  preselectedPackage: string | null;
  addServiceToQuote: (serviceId: string) => void;
  selectPackageForQuote: (packageId: string) => void;
  clearPreselection: () => void;
}

const CmsContext = createContext<CmsContextValue>({
  cms: DEFAULT_CMS_DATA,
  loading: false,
  refreshCms: async () => {},
  preselectedServices: [],
  preselectedPackage: null,
  addServiceToQuote: () => {},
  selectPackageForQuote: () => {},
  clearPreselection: () => {},
});

export function CmsProvider({
  initialData,
  children,
}: {
  initialData?: CmsDatabase;
  children: React.ReactNode;
}) {
  const [cms, setCms] = useState<CmsDatabase>(initialData ?? DEFAULT_CMS_DATA);
  const [loading, setLoading] = useState(!initialData);
  const [preselectedServices, setPreselectedServices] = useState<string[]>([]);
  const [preselectedPackage, setPreselectedPackage] = useState<string | null>(null);

  const refreshCms = useCallback(async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/cms", { cache: "no-store" });
      if (res.ok) {
        const data = (await res.json()) as CmsDatabase;
        setCms(data);
      }
    } catch (err) {
      console.error("Failed to fetch CMS data:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshCms();
  }, [refreshCms]);

  const addServiceToQuote = useCallback((serviceId: string) => {
    setPreselectedPackage(null);
    setPreselectedServices((prev) => (prev.includes(serviceId) ? prev : [...prev, serviceId]));
  }, []);

  const selectPackageForQuote = useCallback(
    (packageId: string) => {
      const pkg = cms.packages.find((p) => p.id === packageId);
      if (pkg) {
        setPreselectedPackage(pkg.name);
        setPreselectedServices(pkg.includedServiceIds);
      }
    },
    [cms.packages]
  );

  const clearPreselection = useCallback(() => {
    setPreselectedPackage(null);
  }, []);

  return (
    <CmsContext.Provider
      value={{
        cms,
        loading,
        refreshCms,
        preselectedServices,
        preselectedPackage,
        addServiceToQuote,
        selectPackageForQuote,
        clearPreselection,
      }}
    >
      {children}
    </CmsContext.Provider>
  );
}

export function useCms() {
  return useContext(CmsContext);
}
