"use client";

import { AnimatePresence, motion } from "motion/react";
import Image from "next/image";
import { useEffect, useState } from "react";

export function Preloader() {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const timer = window.setTimeout(() => setVisible(false), reduced ? 120 : 1250);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div className="bio-loader" initial={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: 0.55 } }}>
          <div className="bio-loader-core">
            <span className="bio-loader-ring" />
            <span className="bio-loader-ring bio-loader-ring-b" />
            <Image src="/nuraya-mark.svg" width={60} height={60} alt="" priority />
          </div>
          <div className="bio-loader-copy">
            <span>NURAYA / نورايا</span>
            <i><b /></i>
            <small>CALIBRATING HUMAN ATLAS</small>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
