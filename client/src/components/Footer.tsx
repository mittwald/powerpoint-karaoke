import type { PropsWithChildren } from "react";
import styles from "./Footer.module.css";

/*
 * The footer deliberately does not use Flow's Link: that one is always bold
 * and adds an external-link icon, while this footer is meant to stay quiet,
 * small and dimmed below the main card.
 */

interface FooterLinkProps extends PropsWithChildren {
  href: string;
  testId: string;
}

function FooterLink({ href, testId, children }: FooterLinkProps) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={styles.link}
      data-testid={testId}
    >
      {children}
    </a>
  );
}

function Dot() {
  return (
    <span className={styles.dot} aria-hidden>
      •
    </span>
  );
}

function Heart() {
  return (
    <svg
      className={styles.heart}
      viewBox="0 0 24 24"
      role="img"
      aria-label="love"
    >
      <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
    </svg>
  );
}

export default function Footer() {
  return (
    <footer className={styles.footer}>
      <div className={`${styles.row} ${styles.primary}`}>
        <FooterLink
          href="https://www.mittwald.de/mstudio/ai-hosting"
          testId="link-mittwald-footer"
        >
          Built with <Heart /> and mittwald AI hosting
        </FooterLink>
        <Dot />
        <FooterLink href="https://unsplash.com" testId="link-unsplash-footer">
          Images by Unsplash
        </FooterLink>
      </div>
      <div className={`${styles.row} ${styles.secondary}`}>
        <FooterLink href="https://www.mittwald.de/impressum" testId="link-impressum">
          Legal
        </FooterLink>
        <Dot />
        <FooterLink
          href="https://github.com/mittwald/powerpoint-karaoke"
          testId="link-github"
        >
          GitHub
        </FooterLink>
      </div>
    </footer>
  );
}
