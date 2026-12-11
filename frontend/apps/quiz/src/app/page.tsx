'use client';
import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Icon } from '@/components/icons';
import { Logo } from '@/components/Logo';
import { QuestionView } from '@/components/QuestionView';
import { Result } from '@/components/Result';
import { UI } from '@/i18n';
import { QUESTIONS, SLIDER, type Lang } from '@/quiz/questions';
import { classify, type Answers } from '@/quiz/scoring';

type Stage = 'welcome' | 'quiz' | 'analyzing' | 'result';
const fresh = (): Answers => [SLIDER.initial, ...QUESTIONS.slice(1).map(() => null)];
const ease = [0.22, 1, 0.36, 1] as const;

export default function Page() {
  const [lang, setLang] = useState<Lang>('uz');
  const [stage, setStage] = useState<Stage>('welcome');
  const [step, setStep] = useState(0);
  const [dir, setDir] = useState(1);
  const [answers, setAnswers] = useState<Answers>(fresh);
  const result = useMemo(() => (stage === 'result' || stage === 'analyzing' ? classify(answers) : null), [stage, answers]);
  const advance = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [stage, step]);
  useEffect(() => {
    if (stage !== 'analyzing') return;
    const t = setTimeout(() => setStage('result'), 2700);
    return () => clearTimeout(t);
  }, [stage]);

  const q = QUESTIONS[step];
  const answered = answers[step] != null;
  const last = step === QUESTIONS.length - 1;

  function go(to: number) {
    clearTimeout(advance.current);
    if (to >= QUESTIONS.length) return setStage('analyzing');
    if (to < 0) return setStage('welcome');
    setDir(to > step ? 1 : -1);
    setStep(to);
  }
  function pickAnswer(v: number) {
    setAnswers((a) => a.map((x, i) => (i === step ? v : x)));
    // Choice questions move on by themselves; the slider and questions with a fact wait for Next.
    if (q.kind !== 'slider' && !q.fact) {
      clearTimeout(advance.current);
      advance.current = setTimeout(() => go(step + 1), 380);
    }
  }
  function restart() {
    setAnswers(fresh());
    setStep(0);
    setStage('welcome');
  }

  return (
    <main className="flex min-h-dvh flex-col">
      <header className="mx-auto flex w-full max-w-4xl items-center justify-between px-4 pt-4 sm:px-6">
        <button type="button" onClick={restart} className="flex items-center gap-2 font-display text-lg font-extrabold" aria-label="FeMate">
          <Logo size={34} />
          FeMate
        </button>
        <div className="flex rounded-full border border-line bg-white p-1 text-sm font-bold" role="group" aria-label="Language">
          {(['uz', 'en'] as const).map((l) => (
            <button key={l} type="button" aria-pressed={lang === l} onClick={() => setLang(l)} className={`min-h-9 min-w-12 rounded-full px-3 transition ${lang === l ? 'bg-navy text-white' : 'text-ink-2'}`}>
              {l === 'uz' ? 'O‘z' : 'En'}
            </button>
          ))}
        </div>
      </header>

      {stage === 'welcome' && <Welcome lang={lang} onStart={() => { setDir(1); setStep(0); setStage('quiz'); }} />}

      {stage === 'quiz' && (
        <div className="mx-auto flex w-full max-w-xl flex-1 flex-col px-4 pt-6 sm:px-6">
          <div className="flex items-center justify-between text-sm font-semibold text-ink-2">
            <span>{UI.question[lang]} {step + 1}/{QUESTIONS.length}</span>
            <span className="tabular-nums">{Math.round(((step + (answered ? 1 : 0)) / QUESTIONS.length) * 100)}%</span>
          </div>
          <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-line" role="progressbar" aria-valuemin={0} aria-valuemax={QUESTIONS.length} aria-valuenow={step + 1}>
            <motion.div className="h-full rounded-full bg-gradient-to-r from-green to-mint" animate={{ width: `${((step + (answered ? 1 : 0)) / QUESTIONS.length) * 100}%` }} transition={{ duration: 0.5, ease }} />
          </div>

          <AnimatePresence mode="wait" custom={dir} initial={false}>
            <motion.div
              key={step}
              custom={dir}
              initial={{ opacity: 0, x: dir * 40 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: dir * -40 }}
              transition={{ duration: 0.32, ease }}
              className="flex-1 pt-7 pb-36"
            >
              <h1 className="font-display text-2xl leading-tight font-extrabold tracking-tight text-balance sm:text-3xl">{q.title[lang]}</h1>
              {q.hint && <p className="mt-2 text-ink-2">{q.hint[lang]}</p>}
              <div className="mt-6">
                <QuestionView q={q} value={answers[step]} onPick={pickAnswer} lang={lang} />
              </div>
              <AnimatePresence>
                {q.fact && answered && (
                  <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="mt-5 flex gap-3 rounded-2xl bg-[#ece9ff] p-4">
                    <Icon name="spark" size={22} className="shrink-0 text-violet" />
                    <div>
                      <div className="text-xs font-bold tracking-wider text-violet uppercase">{UI.fact[lang]}</div>
                      <p className="mt-0.5 text-sm font-medium">{q.fact[lang]}</p>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          </AnimatePresence>

          {/* Bottom bar within thumb reach */}
          <div className="fixed inset-x-0 bottom-0 z-10 border-t border-line bg-paper/85 backdrop-blur-md">
            <div className="mx-auto flex max-w-xl gap-3 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:px-6">
              <button type="button" onClick={() => go(step - 1)} className="flex min-h-14 items-center gap-2 rounded-2xl border-2 border-line bg-white px-5 font-bold transition active:scale-[0.97]">
                <Icon name="back" size={20} />
                <span className="sr-only sm:not-sr-only">{UI.back[lang]}</span>
              </button>
              <button
                type="button"
                disabled={!answered}
                onClick={() => go(step + 1)}
                className="flex min-h-14 flex-1 items-center justify-center gap-2 rounded-2xl bg-navy px-5 font-bold text-white transition active:scale-[0.98] disabled:bg-[#c5cad3]"
              >
                {last ? UI.finish[lang] : UI.next[lang]}
                <Icon name="arrow" size={20} />
              </button>
            </div>
          </div>
        </div>
      )}

      {stage === 'analyzing' && <Analyzing lang={lang} />}
      {stage === 'result' && result && <Result result={result} answers={answers} lang={lang} onRetake={restart} />}
    </main>
  );
}

function Welcome({ lang, onStart }: { lang: Lang; onStart: () => void }) {
  return (
    <div className="mx-auto flex w-full max-w-4xl flex-1 flex-col items-center justify-center px-4 py-10 text-center sm:px-6">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease }}>
        <HeroArt />
      </motion.div>
      <motion.h1
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, delay: 0.1, ease }}
        className="mt-8 max-w-2xl font-display text-4xl leading-[1.05] font-extrabold tracking-tight text-balance sm:text-6xl"
      >
        {UI.title[lang]}
      </motion.h1>
      <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.18, ease }} className="mt-4 max-w-lg text-lg text-ink-2">
        {UI.subtitle[lang]}
      </motion.p>
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.26, ease }} className="mt-8 flex w-full flex-col items-center">
        <button
          type="button"
          onClick={onStart}
          className="group flex min-h-16 w-full max-w-sm items-center justify-center gap-3 rounded-2xl bg-green px-6 text-lg font-extrabold text-white shadow-[0_18px_40px_-14px_rgb(22_163_106/0.9)] transition hover:-translate-y-0.5 active:scale-[0.98]"
        >
          {UI.start[lang]}
          <Icon name="arrow" size={22} className="transition group-hover:translate-x-1" />
        </button>
        <p className="mt-4 text-sm font-semibold text-ink-2">{UI.meta[lang]}</p>
        <p className="mt-1 text-xs text-ink-2/80">{UI.privacy[lang]}</p>
      </motion.div>
    </div>
  );
}

// Piggy bank on a glowing card, with coins orbiting — pure CSS/SVG, no image download.
function HeroArt() {
  const coins = [
    { x: '-8%', y: '18%', s: 46, d: 0 },
    { x: '86%', y: '6%', s: 36, d: 0.8 },
    { x: '92%', y: '70%', s: 52, d: 1.6 },
    { x: '-4%', y: '78%', s: 30, d: 2.2 },
  ];
  return (
    <div className="relative mx-auto size-56 sm:size-64">
      <div className="absolute inset-4 rounded-[36%] bg-gradient-to-br from-mint via-green to-[#0b6b45] shadow-[0_40px_80px_-30px_rgb(22_163_106/0.9),inset_0_-14px_30px_rgb(0_0_0/0.2),inset_0_10px_20px_rgb(255_255_255/0.45)] mascot-float" />
      <div className="absolute top-[14%] left-[24%] h-[12%] w-[34%] -rotate-12 rounded-full bg-white/40 blur-[3px]" />
      <div className="absolute inset-0 grid place-items-center text-white drop-shadow-[0_6px_10px_rgba(16,24,40,0.35)]">
        <Icon name="piggy" size={120} strokeWidth={1.6} />
      </div>
      {coins.map((c, i) => (
        <motion.div
          key={i}
          className="absolute grid place-items-center rounded-full font-display font-extrabold text-[#7a5a00]"
          style={{ left: c.x, top: c.y, width: c.s, height: c.s, fontSize: c.s * 0.42, background: 'radial-gradient(circle at 35% 30%, #fff3c4, #FFD166 55%, #e0a100)', boxShadow: '0 10px 20px -8px rgb(224 161 0 / 0.7)' }}
          animate={{ y: [0, -12, 0], rotate: [0, 12, 0] }}
          transition={{ duration: 3.4, delay: c.d, repeat: Infinity, ease: 'easeInOut' }}
        >
          F
        </motion.div>
      ))}
      <div className="absolute -right-3 bottom-[34%] rounded-2xl bg-white px-3 py-2 text-left shadow-lg">
        <div className="flex h-7 items-end gap-1">
          {[40, 65, 50, 85].map((h, i) => (
            <motion.span key={i} className="w-1.5 rounded-full bg-violet" initial={{ height: 0 }} animate={{ height: h * 0.28 }} transition={{ delay: 0.5 + i * 0.1, duration: 0.6, ease }} />
          ))}
        </div>
      </div>
    </div>
  );
}

function Analyzing({ lang }: { lang: Lang }) {
  const [i, setI] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setI((x) => Math.min(x + 1, UI.analyzing.length - 1)), 900);
    return () => clearInterval(t);
  }, []);
  return (
    <div className="mx-auto flex w-full max-w-md flex-1 flex-col items-center justify-center px-6 text-center" role="status" aria-live="polite">
      <div className="relative size-48">
        {[0, 1, 2, 3, 4].map((k) => (
          <motion.div
            key={k}
            className="absolute grid size-9 place-items-center rounded-full font-display text-sm font-extrabold text-[#7a5a00]"
            style={{ left: `${10 + k * 18}%`, background: 'radial-gradient(circle at 35% 30%, #fff3c4, #FFD166 55%, #e0a100)' }}
            initial={{ top: '-10%', opacity: 0 }}
            animate={{ top: ['-10%', '45%'], opacity: [0, 1, 0] }}
            transition={{ duration: 1.1, delay: k * 0.22, repeat: Infinity, ease: 'easeIn' }}
          >
            F
          </motion.div>
        ))}
        <div className="absolute inset-x-6 bottom-0 grid h-28 place-items-center rounded-[36%] bg-gradient-to-br from-mint to-green text-white shadow-[0_24px_50px_-20px_rgb(22_163_106/0.9)]">
          <Icon name="piggy" size={64} strokeWidth={1.7} />
        </div>
      </div>
      <div className="mt-8 flex h-14 items-end justify-center gap-2" aria-hidden>
        {[0, 1, 2, 3, 4, 5].map((k) => (
          <motion.span key={k} className="w-3 rounded-full bg-violet/80" animate={{ height: ['20%', `${40 + ((k * 37) % 60)}%`, '30%'] }} transition={{ duration: 1.2, delay: k * 0.1, repeat: Infinity, ease: 'easeInOut' }} />
        ))}
      </div>
      <AnimatePresence mode="wait">
        <motion.p key={i} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} className="mt-6 font-display text-xl font-bold">
          {UI.analyzing[i][lang]}
        </motion.p>
      </AnimatePresence>
      <div className="mt-6 h-2 w-full overflow-hidden rounded-full bg-line">
        <motion.div className="h-full rounded-full bg-gradient-to-r from-green to-mint" initial={{ width: 0 }} animate={{ width: '100%' }} transition={{ duration: 2.6, ease: 'easeInOut' }} />
      </div>
    </div>
  );
}
