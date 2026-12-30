'use client';

import { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown, Menu, X } from 'lucide-react';

type NavigationGroup = {
  id: string;
  label: string;
  accessibleLabel?: string;
  links: { lang?: string; href: string; label: string; current: boolean }[];
};

export function SiteNavigation({ label, menu, groups, contact, languages }: { label: string; menu: string; groups: NavigationGroup[]; contact: string; languages: NavigationGroup }) {
  const [open, setOpen] = useState<string | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigation = useRef<HTMLDivElement>(null);
  const menuButton = useRef<HTMLButtonElement>(null);
  const hoverGroup = useRef<string | null>(null);
  useEffect(() => {
    function dismiss(event: PointerEvent) {
      if (event.target instanceof Node && !navigation.current?.contains(event.target)) {
        setOpen(null);
        setMobileOpen(false);
      }
    }
    document.addEventListener('pointerdown', dismiss);
    return () => document.removeEventListener('pointerdown', dismiss);
  }, []);

  function renderGroup(group: NavigationGroup) {
    const language = group === languages;
    const expanded = open === group.id;
    const buttonId = 'nav-trigger-' + group.id;
    const panelId = 'nav-panel-' + group.id;
    return <div key={group.id} className={language ? 'nav-group languages' : 'nav-group'}
      onPointerEnter={event => {
        if (event.pointerType === 'mouse' && !mobileOpen) { hoverGroup.current = group.id; setOpen(group.id); }
      }}
      onPointerLeave={event => {
        if (event.pointerType === 'mouse' && !event.currentTarget.contains(document.activeElement)) {
          hoverGroup.current = null;
          setOpen(current => current === group.id ? null : current);
        }
      }}
      onBlur={event => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(current => current === group.id ? null : current);
      }}
      onKeyDown={event => {
        if (event.key === 'Escape' && expanded) {
          event.preventDefault();
          setOpen(null);
          event.currentTarget.querySelector('button')?.focus();
        }
      }}>
      <button id={buttonId} type="button" className="nav-trigger" aria-expanded={expanded} aria-controls={panelId}
        aria-label={group.accessibleLabel}
        data-current={!language && group.links.some(link => link.current) || undefined}
        onClick={() => {
          if (language) setMobileOpen(false);
          const alreadyHovered = hoverGroup.current === group.id;
          hoverGroup.current = null;
          setOpen(current => current === group.id && !alreadyHovered ? null : group.id);
        }}>
        {group.label}<ChevronDown size={16} aria-hidden="true"/>
      </button>
      <ul id={panelId} className="nav-panel" aria-labelledby={buttonId} hidden={!expanded}>
        {group.links.map(link => <li key={link.href}>
          <a href={link.href} lang={link.lang} hrefLang={link.lang}
            aria-current={link.current ? (language ? 'true' : 'page') : undefined} onClick={() => setOpen(null)}>
            {link.label}{language && link.current && <Check size={16} aria-hidden="true"/>}
          </a>
        </li>)}
      </ul>
    </div>;
  }

  return <div ref={navigation} className="nav-shell" onKeyDown={event => {
    if (event.key === 'Escape' && mobileOpen && !event.defaultPrevented) {
      setOpen(null);
      setMobileOpen(false);
      menuButton.current?.focus();
    }
  }}>
    <button ref={menuButton} type="button" className="nav-trigger nav-mobile-toggle" aria-expanded={mobileOpen} aria-controls="primary-navigation"
      onClick={() => { setOpen(null); setMobileOpen(!mobileOpen); }}>
      <span className="sr-only">{menu}</span>{mobileOpen ? <X aria-hidden="true"/> : <Menu aria-hidden="true"/>}
    </button>
    <nav id="primary-navigation" className="site-nav" aria-label={label} data-mobile-open={mobileOpen}>
      {groups.filter(group => group.links.length).map(renderGroup)}

      <a className="nav-contact" href="#contact" onClick={() => { setOpen(null); setMobileOpen(false); }}>{contact}</a>
    </nav>
    {renderGroup(languages)}
  </div>;
}
