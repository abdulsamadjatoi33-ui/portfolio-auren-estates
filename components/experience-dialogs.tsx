"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { AnimatePresence, motion } from "motion/react";
import { ArrowLeft, ArrowRight, Check, Eye, EyeOff, LockKeyhole, X } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useLanguage } from "@/components/language-provider";

type CommonProps = { open: boolean; onOpenChange: (open: boolean) => void };

function DirectionArrow({ back = false }: { back?: boolean }) {
  const { dir } = useLanguage();
  const pointsLeft = (dir === "ltr" && back) || (dir === "rtl" && !back);
  return pointsLeft ? <ArrowLeft /> : <ArrowRight />;
}

export function AppointmentDialog({ open, onOpenChange }: CommonProps) {
  const { copy } = useLanguage();
  const [step, setStep] = useState(0);
  const [selection, setSelection] = useState({ program: 0, specialist: 0, time: 0 });

  useEffect(() => {
    if (!open) {
      const timer = window.setTimeout(() => {
        setStep(0);
        setSelection({ program: 0, specialist: 0, time: 0 });
      }, 250);
      return () => window.clearTimeout(timer);
    }
  }, [open]);

  const options = useMemo(() => [
    copy.programs.items.map((item) => item.title),
    copy.specialists.people.map((person) => person.name),
    ["09:30", "12:00", "16:30"],
  ], [copy]);

  const choose = (index: number) => {
    if (step === 0) setSelection((value) => ({ ...value, program: index }));
    if (step === 1) setSelection((value) => ({ ...value, specialist: index }));
    if (step === 2) setSelection((value) => ({ ...value, time: index }));
  };

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="dialog-overlay" />
        <Dialog.Content className="dialog-shell appointment-dialog" dir={copy.dir} aria-describedby="appointment-description">
          <div className="dialog-glow" aria-hidden="true" />
          <Dialog.Close className="dialog-close" aria-label={copy.appointment.close}><X /></Dialog.Close>
          <header className="dialog-header">
            <span className="dialog-index">0{Math.min(step + 1, 4)} / 04</span>
            <Dialog.Title>{step === 4 ? copy.appointment.completeTitle : copy.appointment.title}</Dialog.Title>
            <Dialog.Description id="appointment-description">
              {step === 4 ? copy.appointment.completeBody : copy.appointment.subtitle}
            </Dialog.Description>
          </header>

          {step < 4 && (
            <div className="dialog-progress" aria-label={`${step + 1} of 4`}>
              {copy.appointment.steps.map((label, index) => <span className={index <= step ? "active" : ""} key={label}><i />{label}</span>)}
            </div>
          )}

          <div className="dialog-body">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div key={step} className="dialog-step" initial={{ opacity: 0, x: copy.dir === "rtl" ? -28 : 28 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: copy.dir === "rtl" ? 28 : -28 }} transition={{ duration: 0.28 }}>
                {step < 3 && (
                  <>
                    <h3>{step === 0 ? copy.appointment.program : step === 1 ? copy.appointment.specialist : copy.appointment.time}</h3>
                    <div className={`dialog-options dialog-options-${step}`}>
                      {options[step].map((option, index) => {
                        const active = (step === 0 && selection.program === index) || (step === 1 && selection.specialist === index) || (step === 2 && selection.time === index);
                        return <button type="button" className={active ? "selected" : ""} onClick={() => choose(index)} key={option}><span>{option}</span>{active && <Check />}</button>;
                      })}
                    </div>
                  </>
                )}
                {step === 3 && (
                  <form className="demo-details" onSubmit={(event) => event.preventDefault()}>
                    <h3>{copy.appointment.details}</h3>
                    <label><span>{copy.appointment.name}</span><input autoComplete="off" name="nuraya-demo-name" /></label>
                    <label><span>{copy.appointment.email}</span><input type="email" autoComplete="off" name="nuraya-demo-email" /></label>
                    <label><span>{copy.appointment.phone}</span><input inputMode="tel" autoComplete="off" name="nuraya-demo-phone" /></label>
                    <small><LockKeyhole /> {copy.appointment.subtitle}</small>
                  </form>
                )}
                {step === 4 && (
                  <div className="demo-complete"><span><Check /></span><p>{copy.appointment.completeBody}</p></div>
                )}
              </motion.div>
            </AnimatePresence>
          </div>

          <footer className="dialog-actions">
            {step > 0 && step < 4 && <button type="button" className="dialog-back" onClick={() => setStep((value) => value - 1)}><DirectionArrow back />{copy.appointment.back}</button>}
            {step < 4 && <button type="button" className="dialog-next" onClick={() => setStep((value) => value + 1)}>{step === 3 ? copy.appointment.finish : copy.appointment.next}<DirectionArrow /></button>}
            {step === 4 && <Dialog.Close className="dialog-next">{copy.appointment.close}<X /></Dialog.Close>}
          </footer>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

export function PortalDialog({ open, onOpenChange }: CommonProps) {
  const { copy } = useLanguage();
  const [showPassword, setShowPassword] = useState(false);
  const [revealed, setRevealed] = useState(false);

  const handleOpenChange = (nextOpen: boolean) => {
    if (!nextOpen) {
      setShowPassword(false);
      setRevealed(false);
    }
    onOpenChange(nextOpen);
  };

  return (
    <Dialog.Root open={open} onOpenChange={handleOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="dialog-overlay" />
        <Dialog.Content className="dialog-shell portal-dialog" dir={copy.dir} aria-describedby="portal-description">
          <div className="portal-orbit" aria-hidden="true"><i /><i /><i /></div>
          <Dialog.Close className="dialog-close" aria-label={copy.portal.close}><X /></Dialog.Close>
          <header className="dialog-header">
            <span className="portal-lock"><LockKeyhole /></span>
            <Dialog.Title>{copy.portal.title}</Dialog.Title>
            <Dialog.Description id="portal-description">{copy.portal.subtitle}</Dialog.Description>
          </header>
          {!revealed ? (
            <form className="portal-form" onSubmit={(event) => { event.preventDefault(); setRevealed(true); }}>
              <label><span>{copy.portal.email}</span><input type="email" autoComplete="off" name="nuraya-portal-email" /></label>
              <label className="password-field"><span>{copy.portal.password}</span><input type={showPassword ? "text" : "password"} autoComplete="off" name="nuraya-portal-password" /><button type="button" onClick={() => setShowPassword((value) => !value)} aria-label="Toggle password visibility">{showPassword ? <EyeOff /> : <Eye />}</button></label>
              <button className="portal-action" type="submit">{copy.portal.action}<DirectionArrow /></button>
              <small>{copy.portal.note}</small>
            </form>
          ) : (
            <motion.div className="portal-preview" initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }}>
              <div><span>NU / 01</span><b>87</b><small>WELLBEING INDEX</small></div>
              <div><span>RECOVERY</span><i><b /></i><small>{copy.portal.note}</small></div>
              <Dialog.Close>{copy.portal.close}</Dialog.Close>
            </motion.div>
          )}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
