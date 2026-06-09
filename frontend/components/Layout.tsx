import Link from 'next/link';
import type { ReactNode } from 'react';
import AuthWidget from './AuthWidget';

type Props = {
  children: ReactNode;
};

const links = [
  { href: '/', label: 'Home' },
  { href: '/postings', label: 'Postings' },
  { href: '/student', label: 'Student Matches' },
  { href: '/analytics', label: 'Analytics' }
];

export default function Layout({ children }: Props) {
  return (
    <div className="page-shell">
      <header className="page-header">
        <div>
          <h1>Onboarding Platform</h1>
          <p>Govern job postings, match students, and review analytics.</p>
        </div>
        <div className="header-right">
          <nav className="top-nav">
            {links.map((link) => (
              <Link key={link.href} href={link.href} className="nav-link">
                {link.label}
              </Link>
            ))}
          </nav>
          <AuthWidget />
        </div>
      </header>

      <main className="page-content">{children}</main>

     
    </div>
  );
}
