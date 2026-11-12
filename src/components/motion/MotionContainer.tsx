"use client";

import { m } from "framer-motion";
import type { ReactNode } from "react";
import { pageVariants, staggerContainer, cardVariants, listItemVariants } from "@/lib/animations";
import { cn } from "@/lib/utils";

export function MotionPage({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <m.div
      variants={pageVariants}
      initial="hidden"
      animate="visible"
      className={className}
    >
      {children}
    </m.div>
  );
}

export function MotionStagger({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <m.div
      variants={staggerContainer}
      initial="hidden"
      animate="visible"
      className={className}
    >
      {children}
    </m.div>
  );
}

export function MotionCard({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <m.div
      variants={cardVariants}
      className={cn("h-full", className)}
    >
      {children}
    </m.div>
  );
}

export function MotionListItem({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <m.div
      variants={listItemVariants}
      className={className}
    >
      {children}
    </m.div>
  );
}
