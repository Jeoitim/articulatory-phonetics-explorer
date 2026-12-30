import type { Metadata } from 'next';
import './globals.css';
export const metadata: Metadata = {
  title: 'Articulatory · Interactive Articulatory Phonetics Lab',
  description:
    'Explore how consonants and vowels are produced with an interactive SVG vocal tract, vowel chart, lip-rounding animation, and IPA comparison.',
  icons: {
    // Use relative paths so project-site subpaths and reverse proxies resolve icons correctly.
    icon: 'favicon.svg',
    shortcut: 'favicon.svg',
    apple: 'favicon.svg',
  },
};
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" data-theme="system" data-locale="en" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=localStorage.getItem('articulatory-theme');document.documentElement.dataset.theme=t==='light'||t==='dark'?t:'system'}catch(e){}try{var q=new URLSearchParams(location.search).get('lang');var s=localStorage.getItem('articulatory-locale');var p=(navigator.languages&&navigator.languages[0])||navigator.language||'';var d=/^zh\\b/i.test(p)?'bi':'en';var l=(q==='en'||q==='bi'||q==='zh')?q:(s==='en'||s==='bi'||s==='zh')?s:d;document.documentElement.dataset.locale=l;document.documentElement.lang=l==='en'?'en':'zh-CN';document.title=l==='en'?'Articulatory \\u00b7 Interactive Articulatory Phonetics Lab':l==='zh'?'\\u8c03\\u97f3\\u8bed\\u97f3\\u5b66\\u5b9e\\u9a8c\\u5ba4 \\u00b7 \\u4ea4\\u4e92\\u5f0f\\u53d1\\u97f3\\u5668\\u5b98\\u63a2\\u7d22':'Articulatory \\u00b7 \\u4ea4\\u4e92\\u5f0f\\u8c03\\u97f3\\u8bed\\u97f3\\u5b66\\u5b9e\\u9a8c\\u5ba4'}catch(e){}})();`,
          }}
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
