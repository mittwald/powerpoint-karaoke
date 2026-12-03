import type { PropsWithChildren } from "react";
import { Flex, Heading } from "@mittwald/flow-react-components";
import Footer from "./Footer";
import styles from "./FocusTaskLayout.module.css";

/**
 * App shell for single-task pages without navigation, based on Flow's
 * "Focus Task" template: mittwald + app title lockup on top, the task in the
 * middle, legal links in the footer.
 */
export default function FocusTaskLayout({ children }: PropsWithChildren) {
  return (
    <Flex
      justify="center"
      align="center"
      paddingBlock="l"
      paddingInline="xl"
      className={styles.page}
    >
      <Flex
        elementType="main"
        direction="column"
        align="stretch"
        gap="l"
        className={styles.center}
      >
        <Flex
          elementType="header"
          justify="center"
          align="center"
          className={styles.lockup}
        >
          <span
            className={styles.logo}
            role="img"
            aria-label="mittwald"
            data-testid="img-mittwald-logo"
          />
          <span className={styles.divider} aria-hidden />
          <Heading level={1} size="xxl" className={styles.title}>
            PowerPoint Karaoke
          </Heading>
        </Flex>
        {children}
        <Footer />
      </Flex>
    </Flex>
  );
}
