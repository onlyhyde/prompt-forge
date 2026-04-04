import type { Metadata } from "next";
import { JetBrains_Mono } from "next/font/google";
import { ThemeProvider } from "next-themes";
import "./globals.css";

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "PromptForge",
    template: "%s | PromptForge",
  },
  description:
    "AI 프롬프트의 품질을 분석하고 자동으로 최적화하세요. Analyze and automatically optimize your AI prompt quality.",
  keywords: ["prompt engineering", "AI", "LLM", "prompt optimization", "GPT", "Claude", "Gemini"],
  authors: [{ name: "PromptForge" }],
  openGraph: {
    title: "PromptForge",
    description: "AI 프롬프트의 품질을 분석하고 자동으로 최적화하세요.",
    type: "website",
    locale: "ko_KR",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="ko"
      suppressHydrationWarning
      className={`${jetbrainsMono.variable} h-full`}
    >
      <head>
        {/* Pretendard Variable — self-hosted via jsDelivr CDN */}
        <link
          rel="stylesheet"
          as="style"
          href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css"
        />
      </head>
      <body className="min-h-full flex flex-col">
        <ThemeProvider
          attribute="class"
          defaultTheme="dark"
          enableSystem={false}
          disableTransitionOnChange
        >
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
