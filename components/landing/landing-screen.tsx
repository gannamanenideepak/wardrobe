/* eslint-disable @next/next/no-img-element -- the landing illustrations are local SVGs; next/image cannot optimise inline/user photos */
'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { useAlmirah } from '@/lib/store';
import { MoonIcon, SunIcon } from '@/components/icons';
import './landing.css';

gsap.registerPlugin(ScrollTrigger);

const railPieces = ['/demo/garment-01.svg', '/demo/garment-04.svg', '/demo/garment-05.svg', '/demo/garment-06.svg', '/demo/garment-09.svg'];
const shelfPieces = ['/demo/garment-02.svg', '/demo/garment-15.svg'];
const shoePieces = ['/demo/garment-21.svg', '/demo/garment-22.svg'];

export function LandingScreen() {
  const router = useRouter();
  const theme = useAlmirah((state) => state.settings.theme);
  const updateSettings = useAlmirah((state) => state.updateSettings);
  const loadDemo = useAlmirah((state) => state.loadDemo);
  const [opened, setOpened] = useState(false);
  const scene = useRef<HTMLDivElement>(null);
  const leftDoor = useRef<HTMLDivElement>(null);
  const rightDoor = useRef<HTMLDivElement>(null);
  const light = useRef<HTMLDivElement>(null);
  const copy = useRef<HTMLDivElement>(null);
  const timeline = useRef<gsap.core.Timeline | null>(null);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) return;
    const lenis = new Lenis({ duration: 1.05, smoothWheel: true, wheelMultiplier: 0.95 });
    lenis.on('scroll', ScrollTrigger.update);
    const raf = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);
    return () => {
      gsap.ticker.remove(raf);
      lenis.destroy();
    };
  }, []);

  // Mouse / tilt parallax on the closed wardrobe.
  useEffect(() => {
    const node = scene.current;
    if (!node) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const onMove = (event: MouseEvent) => {
      if (opened) return;
      const x = event.clientX / window.innerWidth - 0.5;
      const y = event.clientY / window.innerHeight - 0.5;
      gsap.to(node, { rotateY: x * 9, rotateX: -y * 6, y: y * -8, duration: 0.9, ease: 'power2.out', transformPerspective: 1500 });
    };
    const onTilt = (event: DeviceOrientationEvent) => {
      if (opened) return;
      const x = Math.max(-1, Math.min(1, (event.gamma ?? 0) / 40));
      const y = Math.max(-1, Math.min(1, ((event.beta ?? 0) - 45) / 40));
      gsap.to(node, { rotateY: x * 8, rotateX: -y * 5, duration: 0.8, ease: 'power2.out' });
    };
    window.addEventListener('mousemove', onMove);
    window.addEventListener('deviceorientation', onTilt);
    return () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('deviceorientation', onTilt);
    };
  }, [opened]);

  useGSAP(() => {
    timeline.current = gsap.timeline({ paused: true })
      .to(leftDoor.current, { rotateY: -108, duration: 1.5, ease: 'power3.inOut' }, 0)
      .to(rightDoor.current, { rotateY: 108, duration: 1.5, ease: 'power3.inOut' }, 0)
      .to(light.current, { opacity: 1, duration: 0.9, ease: 'power2.out' }, 0.35)
      .to(scene.current, { scale: 1.12, y: -18, duration: 1.9, ease: 'power2.inOut' }, 0.1)
      .to('.cabinet-interior img', { opacity: 1, y: 0, duration: 0.7, stagger: 0.04, ease: 'power2.out' }, 0.5)
      .to(copy.current, { opacity: 1, y: 0, duration: 0.7, ease: 'power2.out' }, 0.9);
    gsap.set('.cabinet-interior img', { opacity: 0, y: 8 });
  }, { scope: scene });

  const openDoors = () => {
    if (opened) return;
    setOpened(true);
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) {
      gsap.set([leftDoor.current, rightDoor.current], { rotateY: (index) => (index === 0 ? -108 : 108) });
      gsap.set(light.current, { opacity: 1 });
      gsap.set('.cabinet-interior img', { opacity: 1, y: 0 });
      gsap.set(copy.current, { opacity: 1, y: 0 });
      return;
    }
    timeline.current?.play();
  };

  const startSetup = async () => {
    const hasWardrobe = useAlmirah.getState().items.length > 0 && useAlmirah.getState().profile?.name;
    if (!hasWardrobe) await loadDemo();
    router.push('/profile?onboarding=1');
  };

  const tryDemo = async () => {
    await loadDemo();
    router.push('/wardrobe');
  };

  return (
    <div className="landing">
      <header className="landing-nav">
        <Link href="/" className="wordmark" aria-label="Almirah home">
          <span className="wordmark-mark">
            <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
              <rect x="3" y="4" width="18" height="16" rx="1.6" fill="none" stroke="var(--brass-light)" strokeWidth="1.4" />
              <path d="M12 4v16" stroke="var(--brass-light)" strokeWidth="0.9" opacity="0.7" />
            </svg>
          </span>
          <span className="wordmark-text serif">Almirah</span>
        </Link>
        <div style={{ display: 'flex', gap: '0.4rem', alignItems: 'center' }}>
          <Link href="/wardrobe" className="btn btn-quiet" style={{ fontSize: '0.82rem' }}>Open my wardrobe</Link>
          <button
            type="button"
            className="chip"
            onClick={() => void updateSettings({ theme: theme === 'day' ? 'night' : 'day' })}
            aria-label={`Switch to ${theme === 'day' ? 'night' : 'day'} theme`}
            style={{ width: 38, minHeight: 38, justifyContent: 'center', padding: 0 }}
          >
            {theme === 'day' ? <MoonIcon width={17} height={17} /> : <SunIcon width={17} height={17} />}
          </button>
        </div>
      </header>

      <section className="hero">
        <div className="scene" ref={scene}>
          <div className="cabinet">
            <span className="cabinet-cornice" aria-hidden="true" />
            <div className="cabinet-interior" aria-hidden={!opened}>
              <span className="interior-light" ref={light} aria-hidden="true" />
              <div className="interior-row interior-rail">
                {railPieces.map((src) => <img key={src} src={src} alt="" />)}
              </div>
              <div className="interior-row interior-shelf">
                {shelfPieces.map((src) => <img key={src} src={src} alt="" />)}
              </div>
              <div className="interior-row interior-shoes">
                {shoePieces.map((src) => <img key={src} src={src} alt="" />)}
              </div>
            </div>
            <div className="door door-left" ref={leftDoor}>
              <span className="door-panel upper" aria-hidden="true" />
              <span className="door-panel lower" aria-hidden="true" />
              <button type="button" className="door-handle" onClick={openDoors} aria-label="Open the wardrobe doors" />
              <span className="door-knob" aria-hidden="true" />
            </div>
            <div className="door door-right" ref={rightDoor}>
              <span className="door-panel upper" aria-hidden="true" />
              <span className="door-panel lower" aria-hidden="true" />
              <span className="door-handle" onClick={openDoors} aria-hidden="true" />
              <span className="door-knob" aria-hidden="true" />
            </div>
          </div>
        </div>

        <div className="hero-copy" ref={copy}>
          {!opened ? (
            <>
              <h1 className="hero-title serif">Your wardrobe,<br />opened.</h1>
              <p className="hero-sub">Every piece you own, kept in one warm room — and a week of outfits planned from what you actually have.</p>
              <div className="hero-actions">
                <button type="button" className="btn btn-primary" onClick={() => void startSetup()}>Set up my wardrobe</button>
                <button type="button" className="btn btn-ghost" onClick={() => void tryDemo()}>Try with a demo wardrobe</button>
              </div>
              <p className="hero-hint">Turn the handle to look inside</p>
            </>
          ) : (
            <>
              <h1 className="hero-title serif">Let&apos;s fill it.</h1>
              <p className="hero-sub">Photos stay on this device. No login, no subscription, no shopping links — ever.</p>
              <div className="hero-actions">
                <button type="button" className="btn btn-primary" onClick={() => void startSetup()}>Set up my wardrobe</button>
                <button type="button" className="btn btn-ghost" onClick={() => void tryDemo()}>Try with a demo wardrobe</button>
              </div>
            </>
          )}
        </div>

        <span className="scroll-cue" data-visible="true" aria-hidden="true">Scroll</span>
      </section>

      <div className="chapters">
        <section className="chapter" aria-labelledby="chapter-1">
          <div>
            <span className="chapter-number">01</span>
            <h2 id="chapter-1" className="serif">Add your clothes</h2>
            <p>Photograph a pile of laundry or a whole rail. Almirah compresses each photo, reads its colours and files it on the right rail, shelf, drawer or shoe rack.</p>
            <p className="small faint" style={{ marginTop: '0.6rem' }}>Bulk editing makes a hundred pieces feel like ten.</p>
          </div>
          <div className="chapter-visual">
            <div className="visual-rail">
              {railPieces.map((src) => <img key={src} src={src} alt="" />)}
            </div>
            <div className="visual-chips">
              {['Cream linen', 'Terracotta', 'Sage', 'Indigo'].map((label) => <span key={label} className="chip" style={{ minHeight: 28, fontSize: '0.7rem' }}>{label}</span>)}
            </div>
          </div>
        </section>

        <section className="chapter" data-flip="true" aria-labelledby="chapter-2">
          <div>
            <span className="chapter-number">02</span>
            <h2 id="chapter-2" className="serif">Tell us about you</h2>
            <p>A dressing table with a mirror, not a form. Your colouring, comfort rules and the shape of your week quietly steer every suggestion.</p>
            <p className="small faint" style={{ marginTop: '0.6rem' }}>Skip anything. Change everything later.</p>
          </div>
          <div className="chapter-visual">
            <div className="visual-chips">
              {['quiet', 'classic', 'work', 'college', 'no tight fits', 'warm undertone'].map((label) => (
                <span key={label} className="chip" data-active={label === 'quiet' || label === 'warm undertone'} style={{ minHeight: 32, fontSize: '0.76rem' }}>{label}</span>
              ))}
            </div>
            <div className="visual-chips">
              {['#d8c9ae', '#2c3e58', '#b56e52', '#6d7050', '#8b6247'].map((hex) => (
                <span key={hex} style={{ width: 34, height: 34, borderRadius: 9, background: hex, boxShadow: 'inset 0 0 0 1px rgba(0,0,0,0.15)' }} />
              ))}
            </div>
          </div>
        </section>

        <section className="chapter" aria-labelledby="chapter-3">
          <div>
            <span className="chapter-number">03</span>
            <h2 id="chapter-3" className="serif">Get your week</h2>
            <p>Seven days, seven looks, each with a plain-spoken reason. Lock the days you know, shuffle a piece, mark things worn — the planner learns from all of it.</p>
            <p className="small faint" style={{ marginTop: '0.6rem' }}>Laundry, weather, occasion and comfort rules are respected before anything is suggested.</p>
          </div>
          <div className="chapter-visual">
            <div className="visual-week">
              {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day, index) => (
                <span key={day} className="visual-day">
                  <img src={railPieces[index % railPieces.length]} alt="" />
                  {day}
                </span>
              ))}
            </div>
            <div style={{ display: 'flex', justifyContent: 'center', gap: '0.5rem', marginTop: '0.3rem' }}>
              <button type="button" className="btn btn-primary" onClick={() => void startSetup()}>Set up my wardrobe</button>
              <button type="button" className="btn btn-ghost" onClick={() => void tryDemo()}>Try the demo</button>
            </div>
          </div>
        </section>
      </div>

      <footer className="landing-footer">
        <p className="serif" style={{ fontSize: '1.2rem', color: 'var(--ink)' }}>Almirah</p>
        <p>A private wardrobe that lives in your browser.</p>
        <div className="trust-row">
          <span>No account</span>
          <span>No purchases</span>
          <span>No tracking</span>
          <span>Backup in one file</span>
        </div>
        <p style={{ marginTop: '1rem' }}>
          <Link href="/wardrobe" className="btn btn-quiet" style={{ fontSize: '0.8rem' }}>Enter the wardrobe</Link>
          <Link href="/profile?onboarding=1" className="btn btn-quiet" style={{ fontSize: '0.8rem' }}>Set up again</Link>
        </p>
      </footer>
    </div>
  );
}
