import ThemeProviderClient from "@/shared/components/ThemeProviderClient";
import AuthProvider from "@/shared/components/AuthProvider";
import { NotifierProvider } from "@/shared/components/Notifier";

export const metadata = { title: "Plataforma Monitoreo GPS" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body style={{ margin: 0, padding: 0, boxSizing: "border-box", overflow: "hidden" }}>
        <NotifierProvider>
          <ThemeProviderClient>
            <AuthProvider>
                {children}
            </AuthProvider>
          </ThemeProviderClient>
        </NotifierProvider>
      </body>
    </html>
  );
}
