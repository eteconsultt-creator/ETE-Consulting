'use client';

import Image from 'next/image';
import { useRef, useState } from 'react';
import { ArrowRight, BriefcaseBusiness, UserRound } from 'lucide-react';
import { gsap } from 'gsap';
import { SplitText } from 'gsap/SplitText';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';

gsap.registerPlugin(useGSAP, SplitText, ScrollTrigger);

type Audience = { label: string; title: string; text: string; action: string; href: string };
const portraits = ['/images/warsaw-candidate.webp', '/images/warsaw-employer.webp'];
const motion = '(prefers-reduced-motion: no-preference)';

export function Campaign({ audiences }: { audiences: [Audience, Audience] }) {
  const [selected, select] = useState(0);
  const switched = useRef(false);
  const root = useRef<HTMLElement>(null);
  const current = audiences[selected];
  // Keep the editor's exact headline even when its wording changes.
  const [lead, accent] = current.title.split(/(?=Poland and Europe$|Польше и Европе$|Польщі та Європі$|Polsce i Europie$|your team$|своей команды$|своєї команди$|swojego zespołu$)/u);

  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add(motion, () => {
      const el = root.current!;
      const split = SplitText.create(el.querySelector('h1'), {
        type: 'lines', mask: 'lines', autoSplit: true, tag: 'span', linesClass: 'campaign-line',
        onSplit: self => gsap.from(self.lines, {
          yPercent: 105, duration: .62, stagger: .068, ease: 'power3.out',
        }),
      });
      gsap.from(el.querySelectorAll('.campaign-text, .hero-actions'), {
        y: 12, duration: .48, delay: .12, stagger: .065, ease: 'power2.out', clearProps: 'transform',
      });
      if (switched.current) gsap.fromTo(el.querySelector('.portrait-current'), { clipPath: 'inset(0 0 0 100%)' },
        { clipPath: 'inset(0 0 0 0%)', duration: .72, ease: 'power3.inOut', clearProps: 'clipPath' });
      return () => split.revert();
    });
    return () => mm.revert();
  }, { scope: root, dependencies: [selected], revertOnUpdate: true });

  return <section ref={root} className="hero campaign">
    <div className="campaign-art" aria-hidden="true">
      {portraits.map((src, index) => <Image key={src} src={src} alt="" fill unoptimized
        preload={index === 0} className={index === selected ? 'portrait-current' : 'portrait-back'}/>)}
      <svg viewBox="0 0 200 200" fill="none" stroke="currentColor" strokeWidth="4">
        <path d="M0 200 200 0M36 200 200 36M72 200 200 72"/>
      </svg>
    </div>
    <div className="shell campaign-inner">
      <div className="audiences">
        {audiences.map(({label}, i) => <button key={i} type="button" aria-pressed={i === selected}
          aria-controls="audience-content" onClick={() => { switched.current = true; select(i); }}>
          {i ? <BriefcaseBusiness aria-hidden="true"/> : <UserRound aria-hidden="true"/>}{label}
        </button>)}
      </div>
      <div id="audience-content" aria-live="polite" aria-atomic="true">
        <h1 key={selected}>{lead}{accent && <span className="accent">{accent}</span>}</h1>
        <p className="campaign-text">{current.text}</p>
        <div className="hero-actions">
          {[current, audiences[1-selected]].map((link, index) =>
            <a key={link.href} className={index ? 'button secondary' : 'button'} href={link.href}>
              {link.action}<ArrowRight aria-hidden="true" size={19}/>
            </a>)}
        </div>
      </div>
    </div>
  </section>;
}

export function PageMotion() {
  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add(motion, () => {
      const art = document.querySelector('.campaign-art');
      const about = document.querySelector('.about-main');
      if (about) {
        const portrait = about.querySelector('.hero-photo');
        if (portrait) gsap.from(portrait, {
          clipPath: 'inset(0 0 0 100%)', duration: .85, ease: 'power3.inOut', clearProps: 'clipPath',
        });
        gsap.from(about.querySelectorAll('.hero-copy h1, .hero-lead p, .hero-actions'), {
          y: 18, duration: .7, stagger: .07, ease: 'power3.out', clearProps: 'transform',
        });
        const steps = about.querySelector('.about-flow');
        if (steps) gsap.from(steps.children, {
          y: 24, stagger: .13, ease: 'power3.out', duration: .65, clearProps: 'transform',
          scrollTrigger: { trigger: steps, start: 'top 90%', once: true },
        });
      }
      if (art) gsap.to(art, {
        yPercent: 7, ease: 'none',
        scrollTrigger: { trigger: '.campaign', start: 'top top', end: 'bottom top', scrub: true },
      });
      gsap.utils.toArray<HTMLElement>('main .body-content > :is(.editorial, .feature-story, .vacancy-results)').forEach(section => {
        if (section.getBoundingClientRect().top < innerHeight * .85) return;
        gsap.from(section, {
          y: 20, duration: .65, ease: 'power2.out', clearProps: 'transform',
          scrollTrigger: { trigger: section, start: 'top 97%', once: true },
        });
      });
    });
    return () => mm.revert();
  }, []);
  return null;
}
