// src/shared/context/LoaderContext.tsx
"use client";
import { createContext, useContext, useState, useEffect } from "react";
import { Loading } from "@/shared/components/Loading";

type LoaderContextType = {
  show: () => void;
  hide: () => void;
  visible: boolean;
};

const LoaderContext = createContext<LoaderContextType>({
  show: () => {},
  hide: () => {},
  visible: false,
});

export const useLoader = () => useContext(LoaderContext);

export function LoaderProvider({ children }: { children: React.ReactNode }) {
  const [visible, setVisible] = useState(true); // <--- loader inicia visible

  // Loader automático al montar (F5 o primera carga)
  useEffect(() => {
    const timer = setTimeout(() => setVisible(false), 700); // 700ms: ajusta a gusto
    return () => clearTimeout(timer);
  }, []);

  const show = () => setVisible(true);
  const hide = () => setVisible(false);

  return (
    <LoaderContext.Provider value={{ show, hide, visible }}>
      {visible && <Loading />}
      {children}
    </LoaderContext.Provider>
  );
}
