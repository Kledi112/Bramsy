import { Link } from "@tanstack/react-router";
import { motion } from "motion/react";
import { DashboardPreview } from "@/components/DashboardPreview";

export function Hero() {
  return (
    <section className="relative box-border flex h-auto w-full items-center overflow-hidden lg:h-[calc(100dvh-5rem)]">
      <div
        aria-hidden
        className="pointer-events-none absolute -bottom-32 -left-24 h-[420px] w-[420px] rounded-full bg-[radial-gradient(circle,rgba(6,163,151,0.22)_0%,transparent_70%)] blur-2xl"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -bottom-40 -right-20 h-[480px] w-[480px] rounded-full bg-[radial-gradient(circle,rgba(6,163,151,0.18)_0%,transparent_70%)] blur-2xl"
      />

      <div className="container-page relative grid w-full items-center gap-8 py-10 lg:h-full lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)] lg:gap-10 lg:py-8">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="max-w-xl"
        >
          <p className="text-sm font-semibold tracking-tight text-foreground">
            <span className="text-[1.15rem] font-bold text-primary">First</span> SaaS
            platform for Cross-Marketing
          </p>

          <h1 className="mt-5 font-display text-[1.85rem] font-bold leading-[1.18] text-foreground sm:text-[2.05rem] lg:text-[2.35rem] lg:leading-[1.15]">
            Bramsy identifies complementary brand matches, creates meaningful
            partnerships, and helps brands unlock shared commerce growth.
          </h1>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link to="/login" className="btn-outline min-w-[7.5rem]">
              Log In
            </Link>
            <Link to="/signup" className="btn-primary min-w-[7.5rem]">
              Sign Up
            </Link>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 28, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.7, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
          className="relative min-h-0 w-full max-w-full lg:justify-self-end"
        >
          <DashboardPreview />
        </motion.div>
      </div>
    </section>
  );
}
