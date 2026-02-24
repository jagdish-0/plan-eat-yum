import Theme from "@/components/theme";
import { ToastProvider } from "../context/ToastContext";
import { AuthProvider } from "../context/AuthContext";
import MainLayout from "../components/layouts/MainLayout";

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <ToastProvider>
          <AuthProvider>
            <Theme>
              <MainLayout>{children}</MainLayout>
            </Theme>
          </AuthProvider>
        </ToastProvider>
      </body>
    </html>
  );
}
