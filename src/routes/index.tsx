import { createFileRoute } from '@tanstack/react-router';
import { AnimatePresence, motion, useReducedMotion, useScroll, useSpring } from 'framer-motion';
import { ArrowRight, ChevronDown, Feather, ImagePlus, Music2, Pause, Play, RotateCcw, Volume2, VolumeX, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { letter, memories } from '@/lib/letter-content';
import piano from '@/assets/quiet-letter-piano.mp3';
import { LockGate } from '@/components/lock-gate';

export const Route = createFileRoute('/')({
  head: () => ({ meta: [
    { title: 'Pour Bénie — Une lettre de David' },
    { name: 'description', content: 'Une lettre personnelle, à ouvrir doucement et à lire à ton rythme.' },
    { property: 'og:title', content: 'Pour Bénie — Une lettre de David' },
    { property: 'og:description', content: 'Certains mots méritent une lettre.' },
    { property: 'og:type', content: 'website' },
    { name: 'twitter:card', content: 'summary_large_image' },
    { name: 'robots', content: 'noindex, nofollow' },
  ] }),
  component: LetterExperience,
});

function LetterExperience() {
  const [phase, setPhase] = useState<'sealed' | 'opening' | 'reading'>('sealed');
  const [unlocked, setUnlocked] = useState(false);
  const [ready, setReady] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [volume, setVolume] = useState(0.28);
  const [musicExpanded, setMusicExpanded] = useState(false);
  const [audioError, setAudioError] = useState(false);
  const [showMemories, setShowMemories] = useState(false);
  const audio = useRef<HTMLAudioElement>(null);
  const readingHeading = useRef<HTMLHeadingElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 110, damping: 30 });
  useEffect(() => { setReady(true); }, []);
  useEffect(() => {
    if (phase === 'reading') {
      window.scrollTo({ top: 0, behavior: 'instant' });
      readingHeading.current?.focus({ preventScroll: true });
    }
  }, [phase]);

  async function playMusic() {
    if (!audio.current) return;
    audio.current.volume = volume;
    try { await audio.current.play(); setAudioError(false); }
    catch { setAudioError(true); }
  }
  function openLetter() {
    if (phase !== 'sealed') return;
    setPhase(reduced ? 'reading' : 'opening');
    void playMusic();
  }
  function closeLetter() {
    setPhase('sealed'); setShowMemories(false);
    window.scrollTo({ top: 0, behavior: 'instant' });
  }

  if (!unlocked) return (
    <main className="letter-experience">
      <div className="atmosphere" aria-hidden="true" />
      <div className="grain" aria-hidden="true" />
      {ready && <LockGate onUnlock={() => setUnlocked(true)} />}
    </main>
  );

  return (
    <main className={`letter-experience ${phase === 'reading' ? 'is-reading' : ''}`}>
      <div className="atmosphere" aria-hidden="true" />
      <div className="grain" aria-hidden="true" />
      <header className="site-header">
        <span className="quiet-brand"><Feather size={15} strokeWidth={1} /> <span>LES MOTS QUI RESTENT</span></span>
        <span className="header-note">Une lettre. Juste pour toi.</span>
      </header>
      <audio ref={audio} src={piano} preload="none" loop onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} onError={() => setAudioError(true)} />
      <AnimatePresence mode="wait">
        {phase !== 'reading' ? (
          <motion.section key="opening" className="opening-scene" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, y: -25 }} transition={{ duration: reduced ? 0 : 0.65 }}>
            <motion.div className="opening-heading" initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: reduced ? 0 : 1 }}>
              <span className="eyebrow">QUELQUES MOTS, DU FOND DU CŒUR</span>
              <h1>Pour <em>Bénie,</em></h1>
              <p>une lettre que j'aurais peut-être dû écrire<br className="desktop-break" /> depuis longtemps.</p>
              <div className="little-ornament" aria-hidden="true"><span />✧<span /></div>
            </motion.div>
            <motion.div className="envelope-stage" animate={phase === 'opening' ? { y: -18, opacity: [1, 1, 1, 0] } : { y: 0 }} transition={{ duration: 2.5, times: [0, 0.6, 0.88, 1] }} onAnimationComplete={() => { if (phase === 'opening') setPhase('reading'); }}>
              <div className={`envelope ${phase === 'opening' ? 'envelope-open' : ''}`} aria-label="Une enveloppe ivoire, scellée de cire bordeaux avec la lettre B" role="img">
                <div className="envelope-back" />
                <motion.div className="folded-letter" animate={phase === 'opening' ? { y: -140, rotateX: 0 } : { y: 0, rotateX: 15 }} transition={{ delay: 0.9, duration: 1.1 }}>
                  <span className="folded-salutation">Bénie,</span><div className="letter-lines" /><span className="folded-signature">David.</span>
                </motion.div>
                <div className="envelope-front"><div className="fold-left" /><div className="fold-right" /><div className="fold-bottom" /></div>
                <motion.div className="envelope-flap" animate={{ rotateX: phase === 'opening' ? 180 : 0 }} transition={{ delay: 0.45, duration: 0.8 }} />
                <motion.div className="wax-seal" animate={phase === 'opening' ? { opacity: 0, scale: 1.13 } : { opacity: 1, scale: 1 }} transition={{ delay: 0.2, duration: 0.5 }}>
                  <motion.span className="wax-half wax-left" animate={phase === 'opening' ? { x: -20, rotate: -16 } : { x: 0 }}><span>B</span></motion.span>
                  <motion.span className="wax-half wax-right" animate={phase === 'opening' ? { x: 20, rotate: 16 } : { x: 0 }}><span>B</span></motion.span>
                </motion.div>
                <span className="envelope-address">Pour Bénie</span>
              </div>
            </motion.div>
            <motion.div className="opening-action" initial={{ opacity: 0 }} animate={{ opacity: phase === 'opening' ? 0 : 1 }} transition={{ duration: 0.5 }}>
              <button className="open-button" onClick={openLetter} disabled={!ready || phase === 'opening'}>Ouvrir la lettre <ArrowRight size={17} strokeWidth={1.2} /></button>
              <p>Prends un instant. Cette lettre est pour toi.</p>
            </motion.div>
            <div className="opening-footer"><span className="tiny-star">✧</span> À lire doucement. À ton rythme.</div>
          </motion.section>
        ) : (
          <motion.div key="reading" className="reading-scene" initial={{ opacity: 0, y: 45, rotateX: 8 }} animate={{ opacity: 1, y: 0, rotateX: 0 }} transition={{ duration: reduced ? 0 : 1.1 }}>
            <motion.div className="reading-progress" style={{ scaleX: progress }} aria-hidden="true" />
            <div className="reading-top"><span className="eyebrow">DE DAVID À BÉNIE</span><button className="text-button" onClick={closeLetter}><RotateCcw size={13} /> Refermer la lettre</button></div>
            <article className="letter-paper">
              <div className="paper-heading"><span className="paper-number">UNE LETTRE PERSONNELLE</span><h1 ref={readingHeading} tabIndex={-1}>{letter.title}</h1><div className="little-ornament" aria-hidden="true"><span />✧<span /></div></div>
              <p className="salutation">{letter.salutation}</p>
              {letter.body.split('\n\n').map((paragraph, index) => <motion.p key={index} className={paragraph.length < 100 ? 'letter-paragraph short-paragraph' : 'letter-paragraph'} initial={{ opacity: reduced ? 1 : 0, y: reduced ? 0 : 13 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.12 }} transition={{ duration: 0.65 }}>{paragraph}</motion.p>)}
              <motion.div className="letter-closing" initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }}><p>{letter.closing}</p><span className="paper-signature">{letter.signature}</span></motion.div>
              <span className="paper-bottom-star" aria-hidden="true">✧</span>
            </article>
            <section className="memories-section">
              <button className="memories-toggle" onClick={() => setShowMemories(!showMemories)} aria-expanded={showMemories} aria-controls="memories"><span>Quelques souvenirs</span><ChevronDown size={15} className={showMemories ? 'chevron-up' : ''} /></button>
              <AnimatePresence>{showMemories && <motion.div id="memories" initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="memory-content"><div className="polaroids">{memories.map((memory, index) => <figure className="polaroid" key={index}>{memory.image ? <img src={memory.image} alt={memory.caption || 'Photographie personnelle'} loading="lazy" /> : <div className="empty-memory"><ImagePlus size={22} strokeWidth={1} /><span>Une photographie à ajouter</span></div>}<figcaption>{memory.caption || 'Un espace pour un souvenir'}</figcaption></figure>)}</div><p className="memory-note">Les photographies restent à ajouter. Aucun souvenir n’a été inventé.</p></motion.div>}</AnimatePresence>
            </section>
            <motion.section className="final-scene" initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true, amount: 0.4 }} transition={{ duration: 1 }}>
              <div className="little-ornament" aria-hidden="true"><span />✧<span /></div><h2>{letter.finalMessage}</h2><motion.p className="final-signature" initial={{ opacity: 0, clipPath: 'inset(0 100% 0 0)' }} whileInView={{ opacity: 1, clipPath: 'inset(0 0% 0 0)' }} viewport={{ once: true }} transition={{ delay: reduced ? 0 : 0.7, duration: reduced ? 0 : 1.6 }}>{letter.signature}</motion.p><button className="text-button" onClick={closeLetter}><RotateCcw size={13} /> Relire la lettre</button>
            </motion.section>
          </motion.div>
        )}
      </AnimatePresence>
      <div className={`music-player ${musicExpanded ? 'expanded' : ''}`}>
        <div className="music-main"><button className="music-toggle" aria-label={playing ? 'Mettre la musique en pause' : 'Écouter le piano'} onClick={() => { if (playing) audio.current?.pause(); else void playMusic(); }}>{playing ? <Pause size={14} /> : <Play size={14} />}</button><button className="music-label" onClick={() => setMusicExpanded(!musicExpanded)} aria-expanded={musicExpanded} aria-controls="music-settings"><span className={`sound-bars ${playing && !muted ? 'playing' : ''}`} aria-hidden="true"><i /><i /><i /><i /></span><span>Un peu de piano</span></button><button className="music-settings-toggle" onClick={() => setMusicExpanded(!musicExpanded)} aria-label={musicExpanded ? 'Fermer les réglages de musique' : 'Réglages de musique'}>{musicExpanded ? <X size={13} /> : <Music2 size={13} />}</button></div>
        {musicExpanded && <div id="music-settings" className="music-settings"><button aria-label={muted ? 'Réactiver le son' : 'Couper le son'} onClick={() => { const next = !muted; setMuted(next); if (audio.current) audio.current.muted = next; }}>{muted ? <VolumeX size={16} /> : <Volume2 size={16} />}</button><input type="range" min="0" max="1" step="0.01" value={volume} aria-label="Volume de la musique" onChange={(event) => { const next = Number(event.target.value); setVolume(next); if (audio.current) audio.current.volume = next; }} /><span>{Math.round(volume * 100)}%</span></div>}
        {audioError && <p className="audio-error" role="status">Le piano est indisponible. Tu peux continuer à lire.</p>}
      </div>
      {phase !== 'reading' && <span className="bottom-dedication">POUR TOI, EN TOUTE SINCÉRITÉ.</span>}
    </main>
  );
}
