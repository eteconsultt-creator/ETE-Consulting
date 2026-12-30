import type { ReactNode } from 'react';
import '@fontsource-variable/manrope';
import '../styles.css';
export default function RootLayout({ children }: { children: ReactNode }) {
  return <html lang="en"><body>{children}</body></html>;
}
