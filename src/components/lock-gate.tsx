import { motion, useReducedMotion } from 'framer-motion';
import { useEffect, useState, type FormEvent } from 'react';
import { HINT, PASSWORD } from '@/lib/lock-config';
import '@/components/lock-gate.css';

const clean = (value: string) => value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim().toLowerCase();

export function LockGate({ onUnlock }: { onUnlock: () => void }) {
  const [value, setValue] = useState('');
  const [errors, setErrors] = useState(0);
  const [open, setOpen] = useState(false);
  const reduced = useReducedMotion();

  useEffect(() => {
    if (!open) return;
    const timer = setTimeout(onUnlock, reduced ? 200 : 1900);
    return () => clearTimeout(timer);
  }, [open, onUnlock, reduced]);

  function submit(event: FormEvent) {
    event.preventDefault();
    if (open) return;
    if (clean(value) === clean(PASSWORD)) setOpen(true);
    else { setErrors(errors + 1); setValue(''); }
  }

  return (
    <motion.section className="lock-scene" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.9 }}>
      <motion.div className="lock-art" animate={open && !reduced ? { scale: [1, 1, 1.12, 0.9], opacity: [1, 1, 1, 0] } : {}} transition={{ duration: 1.9, times: [0, 0.45, 0.7, 1] }}>
        <motion.div className="lock-halo" animate={{ opacity: open ? 1 : [0.25, 0.5, 0.25], scale: open ? 1.5 : 1 }} transition={open ? { duration: 0.9 } : { duration: 4, repeat: Infinity }} />
        <motion.div key={errors} animate={errors && !open && !reduced ? { x: [0, -12, 11, -8, 5, 0] } : {}} transition={{ duration: 0.5 }}>
          <svg viewBox="0 0 160 200" width="150" aria-hidden="true">
            <defs>
              <radialGradient id="wax" cx="35%" cy="25%" r="85%"><stop offset="0" stopColor="var(--wax-light)" /><stop offset=".5" stopColor="var(--primary)" /><stop offset="1" stopColor="var(--wax-dark)" /></radialGradient>
            </defs>
            <motion.path d="M45 98V62a35 35 0 0 1 70 0v36" fill="none" stroke="var(--accent)" strokeWidth="11" strokeLinecap="round" animate={open ? { y: -24, rotate: -28 } : { y: 0, rotate: 0 }} style={{ originX: 1, originY: 1 }} transition={{ type: 'spring', stiffness: 160, damping: 13 }} />
            <rect x="22" y="88" width="116" height="100" rx="18" fill="url(#wax)" stroke="var(--accent)" strokeWidth="1.5" />
            <rect x="31" y="97" width="98" height="82" rx="12" fill="none" stroke="var(--accent)" strokeWidth=".6" opacity=".6" />
            <motion.path d="M80 120a11 11 0 0 1 6 20l4 21H70l4-21a11 11 0 0 1 6-20Z" animate={{ fill: open ? 'var(--paper-light)' : 'var(--shadow)' }} />
          </svg>
        </motion.div>
        {open && !reduced && Array.from({ length: 14 }, (_, i) => (
          <motion.span key={i} className="lock-spark" aria-hidden="true" initial={{ x: 0, y: 0, opacity: 0 }} animate={{ x: Math.cos(i * 0.449) * 140, y: Math.sin(i * 0.449) * 140, opacity: [0, 1, 0] }} transition={{ duration: 1.2, delay: 0.25 }}>✧</motion.span>
        ))}
      </motion.div>
      <h1>Pour <em>Bénie,</em></h1>
      <p>Ces mots sont gardés pour toi seule.</p>
      <form onSubmit={submit}>
        <input type="password" value={value} onChange={(e) => setValue(e.target.value)} placeholder="Ton mot de passe" aria-label="Mot de passe" autoComplete="off" autoCapitalize="none" disabled={open} />
        <button className="open-button" type="submit" disabled={open || !value.trim()}>Déverrouiller</button>
      </form>
      <p className="lock-message" role="status">{open ? 'La lettre s’ouvre à toi…' : errors === 0 ? '' : errors < 2 ? 'Ce n’est pas encore ça. Essaie doucement.' : `Un indice : ${HINT}`}</p>
    </motion.section>
  );
}
