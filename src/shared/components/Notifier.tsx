// src/shared/components/Notifier.tsx
"use client";
import { createContext, useContext, useState } from "react";
import { Snackbar, Alert } from "@mui/material";

const NotifierContext = createContext<{ show: (msg: string, type?: "success" | "error" | "info" | "warning") => void }>({ show: () => {} });

export function NotifierProvider({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const [msg, setMsg] = useState("");
  const [type, setType] = useState<"success" | "error" | "info" | "warning">("info");
  const show = (txt: string, t: "success" | "error" | "info" | "warning" = "info") => {
    setMsg(txt);
    setType(t);
    setOpen(true);
  };
  return (
    <NotifierContext.Provider value={{ show }}>
      {children}
      <Snackbar open={open} autoHideDuration={3500} onClose={() => setOpen(false)} anchorOrigin={{ vertical: "top", horizontal: "center" }}>
        <Alert onClose={() => setOpen(false)} severity={type} variant="filled" sx={{ width: "100%" }}>
          {msg}
        </Alert>
      </Snackbar>
    </NotifierContext.Provider>
  );
}

export function useNotifier() {
  return useContext(NotifierContext);
}
