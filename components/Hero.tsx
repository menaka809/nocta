"use client";

import { motion, type Variants } from "framer-motion";
import Frames from "./Frames";
import { useLenis } from "./SmoothScroll";

const lux = [0.65, 0.05, 0.1, 1] as const;

const wipe: Variants = {
  hidden: { clipPath: "inset(0 100% 0 0)" },
  show: {
    clipPath: "inset(0 0% 0 0)",
    transition: { duration: 1.4, ease: lux, delay: 0.3 },
  },
};

const fade: Variants = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 1, ease: lux } },
};

export default function Hero() {
  const { scrollTo } = useLenis();

  return (
    <section className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden px-6">
      {/* Ambient drifting frame + spotlight */}
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute left-1/2 top-1/2 h-[80vh] w-[80vh] -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent/[0.05] blur-[120px]" />
        <motion.div
          initial={{ opacity: 0, scale: 1.1 }}
          animate={{ opacity: 0.12, scale: 1 }}
          transition={{ duration: 2, ease: lux, delay: 0.6 }}
          className="animate-drift absolute left-1/2 top-[42%] w-[120vw] max-w-[1400px] -translate-x-1/2 -translate-y-1/2 md:w-[80vw]"
        >
          <Frames shape="aviator" frame="#4a4a48" lens="#101010" className="w-full" />
        </motion.div>
      </div>

      <motion.div
        variants={fade}
        initial="hidden"
        animate="show"
        transition={{ delay: 0.2 }}
        className="mb-8 flex items-center gap-4"
      >
        <span className="h-px w-8 bg-accent/40" />
        <p className="text-xs uppercase tracking-editorial text-accent">
          The Nocta Eyewear House
        </p>
        <span className="h-px w-8 bg-accent/40" />
      </motion.div>

      {/* Mask-wipe wordmark */}
      <div className="overflow-hidden">
        <motion.h1
          variants={wipe}
          initial="hidden"
          animate="show"
          className="font-display text-[22vw] font-medium leading-[0.85] tracking-tight text-offwhite md:text-[16vw] lg:text-[13rem]"
        >
          NOCTA
        </motion.h1>
      </div>

      <motion.p
        variants={fade}
        initial="hidden"
        animate="show"
        transition={{ delay: 1.4 }}
        className="mt-8 max-w-md text-center font-display text-lg italic text-muted md:text-xl"
      >
        Frames for the after hours.
      </motion.p>

      <motion.button
        variants={fade}
        initial="hidden"
        animate="show"
        transition={{ delay: 1.7 }}
        onClick={() => scrollTo("#collection", { offset: 0 })}
        className="mt-12 flex flex-col items-center gap-3 text-xs uppercase tracking-editorial text-muted transition-colors hover:text-offwhite"
      >
        View the collection
        <span className="h-12 w-px bg-gradient-to-b from-accent to-transparent" />
      </motion.button>
    </section>
  );
}
