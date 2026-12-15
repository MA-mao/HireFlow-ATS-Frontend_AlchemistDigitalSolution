import "@fontsource-variable/bricolage-grotesque";
import "@fontsource-variable/figtree";
import "./globals.css";
import Providers from "@/components/layout/Providers";
import SplashScreen from "@/components/layout/SplashScreen";

const THEME_SCRIPT = `try{var t=localStorage.getItem("hireflow.theme")||(matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light");document.documentElement.dataset.theme=t}catch(e){}`;

export const metadata = {
  title: "HireFlow | Applicant tracking and interview scheduling",
  description: "Publish jobs, move candidates through your pipeline and book interviews in one place.",
};

export const viewport = { themeColor: "#094a3d" };

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      {/* Extensions such as ColorZilla add attributes to body before React loads. */}
      <body suppressHydrationWarning>
        <SplashScreen />
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
