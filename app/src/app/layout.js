import Theme from "@/components/theme";
import { ToastProvider } from "../context/ToastContext";
import { AuthProvider } from "../context/AuthContext";
import MainLayout from "../components/layouts/MainLayout";

export const metadata = {
  title: "Feasto",
  description: "Recipes, meal planning, groceries, and culinary inspiration.",
  icons: {
    icon: "/feasto.ico",
  },
};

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
