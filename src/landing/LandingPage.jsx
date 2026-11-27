import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { PLATFORM_ENABLED } from '../platform/config';
import { V4_ENABLED } from '../v4/config';
import { useMedia } from './useFit';
import WeeksSection from './WeeksSection';
import { GetStarted, Practice } from './LowerSections';
import { Why, Assessment, Who, AiSection, Safety, Faq, FinalCta, Footer, SectionLink } from './ExtraSections';
import StickyBar, { BAR_H } from './StickyBar';
import PricingSection from './PricingSection';
import { TAGS } from './config';
import '@fontsource/syne/700.css';
import '@fontsource/montserrat/600.css';
import '@fontsource/dm-sans/400.css';
import './landing.css';
import logo from '../assets/landing/logo.webp';
import chevron from '../assets/landing/chevron.svg';
import hero1 from '../assets/landing/hero-1.webp';
import hero2 from '../assets/landing/hero-2-shape.webp';
import hero3 from '../assets/landing/hero-3.webp';
import hero4 from '../assets/landing/hero-4-shape.webp';
import hero5 from '../assets/landing/hero-5.webp';
import hero6 from '../assets/landing/hero-6-photo.webp';
import hero7 from '../assets/landing/hero-7.webp';

import { PAY_ENABLED } from '../pay/payApi';
const goTo = id => { const el = document.getElementById(id); if (el) el.scrollIntoView({ behavior: window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); };
const SIGNUP = V4_ENABLED ? '/v4/register/' : '/register/';
const toTop = e => { e.preventDefault(); window.scrollTo({ top: 0, behavior: 'smooth' }); };

function useAccount() {
  const { isLoggedIn } = useAuth();
  return isLoggedIn ? { to: PLATFORM_ENABLED ? '/platform' : '/dashboard', label: 'My dashboard', signedIn: true } : { to: '/login/', label: 'Log in', signedIn: false };
}

// one repeating group of five pills, in the design's own arrangement: [centre x, centre y, width, height, tilt, look]  (design units, group width 421)
const GROUP = [[141, 38, 133, 36, 25, 'out'], [250, 13, 139, 44, -4, 'solid'], [405, 11, 133, 36, -25, 'out'], [331, 74, 138, 38, 0, 'out'], [490, 78, 139, 36, 0, 'warm']];
const GROUP_W = 421;

/** Still (not moving) floating tags, scaled with the window so they always span it. */
function Chips() {
  const pills = [];
  for (let g = -1; g <= 5; g += 1) GROUP.forEach(([x, y, w, h, tilt, look], i) => {
    const warm = look === 'warm' ? (g % 2 === 0 ? 'sun' : 'coral') : look;
    pills.push(<span key={`${g}-${i}`} className={`lp-chip ${warm}`} style={{ left: `calc(var(--u) * ${x + g * GROUP_W})`, top: `calc(var(--u) * ${y + 62})`, minWidth: `calc(var(--u) * ${w})`, height: `calc(var(--u) * ${h})`, transform: `translate(-50%, -50%) rotate(${tilt}deg)` }} data-tag={TAGS[(((g + 1) * 5 + i) % TAGS.length + TAGS.length) % TAGS.length]} />);
  });
  return <div className="lp-chips" aria-hidden="true">{pills}</div>;
}

/** Desktop hero. Laid out to fill the window (whatever its shape): the photo row spans the width, the headline scales with the
 *  smaller of its width and height, and the tags sit along the bottom. */
function HeroDesktop() {
  const acct = useAccount();
  return (
    <div className="lp-herof lp-herobg">
      <header className="lp-hnav">
        <img src={logo} alt="iMenteo" className="lp-hlogo" />
        <nav aria-label="Main" className="lp-hlinks">
          <a href="#top" className="lp-hpill" onClick={toTop}>Home</a>
          <SectionLink id="how-it-works" className="lp-hlink">How it works<img src={chevron} alt="" /></SectionLink>
          <SectionLink id="get-started" className="lp-hlink">The platform<img src={chevron} alt="" /></SectionLink>
          <Link to="/about/" className="lp-hlink">About</Link>
          <Link to="/career-xray/" className="lp-hlink">Career X-Ray</Link>
          {PAY_ENABLED && <Link to="/pricing/" className="lp-hlink">Pricing</Link>}
          <Link to="/contact/" className="lp-hlink">Contact</Link>
        </nav>
        <Link to={acct.to} className="lp-hlogin">{acct.label}</Link>
      </header>

      <div className="lp-hstrip" aria-hidden="true">
        <img src={hero1} alt="" className="p" fetchpriority="high" />
        <img src={hero2} alt="" className="p shape a" />
        <img src={hero3} alt="" className="p" />
        <img src={hero4} alt="" className="p shape b" />
        <img src={hero5} alt="" className="p" />
        <div className="p leaf"><img src={hero6} alt="" /></div>
        <img src={hero7} alt="" className="p" />
      </div>

      <div className="lp-hbody">
        <h1 className="lp-hh1"><span className="l1">Every dream</span><span className="l2">has its own</span><span className="l3"><i>orbit</i></span></h1>
        <div className="lp-hside">
          <p>iMenteo charts your orbit, from Class 6 to college. A career assessment finds exactly where you stand, a study path builds the course to where you're headed, and real mentors stay with you for every lesson, every doubt and every step up.</p>
          <div className="lp-hcta">
            <Link to={acct.signedIn ? acct.to : SIGNUP} className="lp-btn lp-herobtn">{acct.signedIn ? 'Open my dashboard' : 'Take the career assessment'}</Link>
            <SectionLink id="how-it-works" className="lp-herolink">See how it works</SectionLink>
          </div>
        </div>
      </div>
      <Chips />
    </div>
  );
}

/** Phone and tablet hero: same pieces, laid out in a column. */
function HeroMobile() {
  const [open, setOpen] = useState(false);
  const acct = useAccount();
  const strip = [[hero1, 'photo'], [hero2, 'shape'], [hero3, 'photo'], [hero4, 'shape'], [hero5, 'photo'], [hero6, 'photo round'], [hero7, 'photo']];
  return (
    <div className="lp-mhero lp-herobg">
      <header className="lp-mnav">
        <img src={logo} alt="iMenteo" />
        <button type="button" className="lp-burger" aria-expanded={open} aria-controls="lp-menu" aria-label={open ? 'Close menu' : 'Open menu'} onClick={() => setOpen(o => !o)}><span /><span /><span /></button>
        {open && (
          <nav id="lp-menu" className="lp-menu" aria-label="Main">
            <a href="#top" onClick={e => { toTop(e); setOpen(false); }}>Home</a>
            <SectionLink id="how-it-works" onDone={() => setOpen(false)}>How it works</SectionLink>
            <SectionLink id="get-started" onDone={() => setOpen(false)}>The platform</SectionLink>
            <Link to="/about/" onClick={() => setOpen(false)}>About</Link>
            <Link to="/career-xray/" onClick={() => setOpen(false)}>Career X-Ray</Link>
            {PAY_ENABLED && <Link to="/pricing/" onClick={() => setOpen(false)}>Pricing</Link>}
            <Link to="/contact/" onClick={() => setOpen(false)}>Contact</Link>
            <Link to={acct.to} className="lp-login-m">{acct.label}</Link>
          </nav>
        )}
      </header>
      <div className="lp-strip" aria-hidden="true"><div className="lp-strip-in">{[...strip, ...strip].map(([src, cls], i) => <img key={i} src={src} alt="" className={`lp-sp ${cls}`} />)}</div></div>
      <h1 className="lp-mh1">EVERY DREAM<br />HAS ITS OWN<br /><i>ORBIT</i></h1>
      <p className="lp-mlede">iMenteo charts your orbit, from Class 6 to college. A career assessment finds exactly where you stand, a study path builds the course to where you're headed, and real mentors stay with you for every lesson, every doubt and every step up.</p>
      <div className="lp-mcta"><Link to={acct.signedIn ? acct.to : SIGNUP} className="lp-btn">{acct.signedIn ? 'Open my dashboard' : 'Take the career assessment'}</Link><SectionLink id="how-it-works" className="lp-herolink">See how it works</SectionLink></div>
      <div className="lp-mtagrow" aria-hidden="true">{TAGS.map((t, i) => <span key={t} className={`lp-chip m c${i % 4}`} style={{ transform: `rotate(${[-4, 3, -2, 5][i % 4]}deg)` }} data-tag={t} />)}</div>
    </div>
  );
}

/** The home page. `focus` names a section to scroll to on arrival (the old /pricing link lands on the prices). */
export default function LandingPage({ focus }) {
  const wide = useMedia('(min-width: 1024px)', true);
  useEffect(() => { if (!focus) return undefined; const t = setTimeout(() => goTo(focus), 80); return () => clearTimeout(t); }, [focus]);
  return (
    <div className="lp" id="top">
      <StickyBar />
      {wide ? <HeroDesktop /> : <HeroMobile />}
      <Why />
      <WeeksSection offset={BAR_H} />
      <GetStarted />
      <Assessment />
      <Who />
      <Practice />
      <AiSection />
      <Safety />
      {PAY_ENABLED && <PricingSection />}
      <Faq />
      <FinalCta />
      <Footer />
    </div>
  );
}
