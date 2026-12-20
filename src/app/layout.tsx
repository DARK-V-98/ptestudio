import type { Metadata, Viewport } from 'next';
// The approved design's own files, in its own order (later files override earlier ones).
import './design/fonts.css';
import './design/styles.css';
import './design/studio.css';
import './design/pip.css';
import './design/pop.css';
import './design/motion.css';
import './design/app.css';

export const metadata: Metadata = {
  title: { default: 'PTE Studio · SmartLabs', template: '%s · PTE Studio' },
  description: 'Practise every PTE Academic question type, write essays and rehearse test day with SmartLabs.',
  robots: { index: false, follow: false }, // until launch
};
export const viewport: Viewport = { width: 'device-width', initialScale: 1, viewportFit: 'cover', themeColor: '#f5f9ff' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body>{children}</body></html>;
}
