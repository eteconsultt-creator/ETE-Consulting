import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import './admin.css';
export const metadata: Metadata = { title: 'ETE Consulting administration', robots: { index: false, follow: false } };
export default function Layout({ children }: { children: ReactNode }) { return children; }
