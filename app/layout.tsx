import type { Metadata } from "next";
import { JetBrains_Mono, Space_Grotesk, Silkscreen } from "next/font/google";
import "./globals.css";
import Providers from "./providers";
import { Toaster } from "@/components/ui/toast";
import { DynamicDialog } from "@/components/core/Dialog";

const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
  weight: ["100", "200", "300", "400", "500", "600", "700", "800"],
});

const silkscreen = Silkscreen({
  variable: "--font-silkscreen",
  subsets: ["latin"],
  weight: ["400", "700"],
});

export const metadata: Metadata = {
  title: {
    template: "%s | Kyoupix",
    default: "Kyoupix | Self Photobooth",
  },
  description: "Your go-to self-service photobooth experience",
  icons: {
    icon: "/favicon.ico?v=3",
    apple: "/favicon.ico?v=3"
  }
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${spaceGrotesk.variable} ${jetbrainsMono.variable} ${silkscreen.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="min-h-full flex flex-col">
        <Providers>
          {children}
          {/* <Toaster /> */}
          <DynamicDialog />
        </Providers>
      </body>
    </html>
  );
}
