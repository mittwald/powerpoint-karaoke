import type { PropsWithChildren } from "react";
import styles from "./slides.module.css";

interface SlideFrameProps extends PropsWithChildren {
  className?: string;
}

/** Black full-screen slide with the mittwald logo in the top-right corner. */
export default function SlideFrame({ className, children }: SlideFrameProps) {
  return (
    <section className={className ? `${styles.slide} ${className}` : styles.slide}>
      <span className={styles.logo} role="img" aria-label="mittwald" />
      {children}
    </section>
  );
}
