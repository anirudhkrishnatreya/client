import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { PLATFORM_ENABLED } from '../platform/config';
import { V4_ENABLED } from '../v4/config';
import { PAY_ENABLED } from '../pay/payApi';
import Icon from '../platform/ui/Icon';
import { FooterNav, SectionLink, Tag } from '../landing/ExtraSections';
import { findPage, normalise, PAGES } from '../seo/site';
import logo from '../assets/landing/logo.webp';
import '@fontsource/montserrat/600.css';
import '@fontsource/dm-sans/400.css';
import '../landing/landing.css';
import './site.css';

export const SIGNUP = V4_ENABLED ? '/v4/register/' : '/register/';

const NAV = [
  ['/career-xray/', 'Career X-Ray'],
  ...(PAY_ENABLED ? [['/pricing/', 'Pricing']] : []),
  ['/for-parents/', 'Parents'],
  ['/for-schools/', 'Schools'],
  ['/guides/', 'Guides'],
  ['/faq/', 'FAQ']
];

export function useAccount() {
  const { isLoggedIn } = useAuth();
  return isLoggedIn ? { to: PLATFORM_ENABLED ? '/platform' : '/dashboard', label: 'My dashboard', signedIn: true } : { to: '/login/', label: 'Log in', signedIn: false };
}

function Header() {
  const acct = useAccount();
  const { pathname } = useLocation();
  const here = normalise(pathname);
  const [open, setOpen] = useState(false);
  const item = ([to, label], extra = {}) => <Link key={to} to={to} className={here === to || (to !== '/' && here.startsWith(to)) ? 'on' : ''} aria-current={here === to ? 'page' : undefined} {...extra}>{label}</Link>;
  return (
    <header className="lp-bar show xr-bar st-bar">
      <div className="lp-bar-in">
        <Link to="/" className="lp-bar-logo" aria-label="iMenteo home"><img src={logo} alt="iMenteo" width="90" height="30" /></Link>
        <nav className="lp-bar-links" aria-label="Main">
          <SectionLink id="how-it-works">How it works</SectionLink>
          {NAV.map(n => item(n))}
        </nav>
        <span className="lp-bar-cta">
          <Link to={acct.to} className="lp-bar-ghost">{acct.label}</Link>
          {!acct.signedIn && <Link to={SIGNUP} className="lp-bar-solid st-hide-sm">Get started</Link>}
          <button type="button" className="lp-burger st-burger" aria-expanded={open} aria-controls="st-menu" aria-label={open ? 'Close menu' : 'Open menu'} onClick={() => setOpen(o => !o)}><span /><span /><span /></button>
        </span>
      </div>
      {open && (
        <nav id="st-menu" className="lp-menu st-menu" aria-label="Main">
          <Link to="/" onClick={() => setOpen(false)}>Home</Link>
          <SectionLink id="how-it-works" onDone={() => setOpen(false)}>How it works</SectionLink>
          {NAV.map(n => item(n, { onClick: () => setOpen(false) }))}
          <Link to="/about/" onClick={() => setOpen(false)}>About</Link>
          <Link to="/contact/" onClick={() => setOpen(false)}>Contact</Link>
          {!acct.signedIn && <Link to={SIGNUP} className="lp-login-m" onClick={() => setOpen(false)}>Get started</Link>}
        </nav>
      )}
    </header>
  );
}

/** Visible breadcrumbs: the same trail the BreadcrumbList structured data describes. */
function Crumbs() {
  const { pathname } = useLocation();
  const page = findPage(pathname, { payEnabled: PAY_ENABLED });
  if (!page || page.path === '/') return null;
  const trail = [];
  for (let p = page; p; p = p.parent ? PAGES.find(x => x.path === p.parent) : null) trail.unshift(p);
  return (
    <nav className="st-crumbs" aria-label="Breadcrumb">
      <ol>
        <li><Link to="/">Home</Link></li>
        {trail.map((p, i) => <li key={p.path}>{i === trail.length - 1 ? <span aria-current="page">{p.heading || p.nav}</span> : <Link to={p.path}>{p.heading || p.nav}</Link>}</li>)}
      </ol>
    </nav>
  );
}

export default function SiteLayout({ children }) {
  return (
    <div className="lp st-page" id="top">
      <a href="#main" className="st-skip">Skip to content</a>
      <Header />
      <Crumbs />
      <main id="main" tabIndex={-1}>{children}</main>
      <footer className="lpx-foot st-foot"><FooterNav /></footer>
    </div>
  );
}

/** The opening block of a content page: the page's only h1. */
export function PageHero({ tag, icon = 'sparkles', title, children }) {
  return (
    <section className="st-hero" aria-labelledby="st-h1">
      {tag && <Tag icon={icon}>{tag}</Tag>}
      <h1 id="st-h1">{title}</h1>
      {children && <div className="st-lede">{children}</div>}
    </section>
  );
}

/** A plain text section with an h2. */
export function Section({ id, title, children, className = '' }) {
  return (
    <section id={id} className={`st-sec ${className}`} aria-labelledby={id ? `${id}-h` : undefined}>
      {title && <h2 id={id ? `${id}-h` : undefined}>{title}</h2>}
      {children}
    </section>
  );
}

/** Questions with their answers always visible (easy to read, and easy for answer engines to quote). */
export function QA({ items }) {
  return (
    <div className="st-qa">
      {items.map(([q, a]) => <div key={q} className="st-qa-item"><h3>{q}</h3><p>{a}</p></div>)}
    </div>
  );
}

/** The closing call to action on a content page. */
export function PageCta({ title = 'Start with the career assessment.', text = 'Find your level and your fit. The platform builds your path from there.' }) {
  const acct = useAccount();
  return (
    <section className="lpx lpx-final st-cta" aria-label="Get started">
      <div className="lpx-final-in">
        <h2>{title}</h2>
        <p>{text}</p>
        <div className="lpx-ctas">
          <Link to={acct.signedIn ? acct.to : SIGNUP} className="lpx-btn white">{acct.signedIn ? 'Open my dashboard' : 'Take the career assessment'}<Icon name="chevronRight" size={18} /></Link>
          <Link to="/career-xray/" className="lpx-btn outline">See a sample report</Link>
        </div>
      </div>
    </section>
  );
}
