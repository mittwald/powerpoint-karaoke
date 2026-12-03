import type { PropsWithChildren } from "react";
import { Flex } from "@mittwald/flow-react-components";
import Footer from "./Footer";
import styles from "./FocusTaskLayout.module.css";

/**
 * App shell for single-task pages without navigation, based on Flow's
 * "Focus Task" template: logos on top, the task in the middle, legal links
 * in the footer.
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
        <Flex justify="center" align="center" gap="xl" wrap="wrap">
          <span
            className={`${styles.logo} ${styles.mittwald}`}
            role="img"
            aria-label="mittwald"
            data-testid="img-mittwald-logo"
          />
          <span
            className={`${styles.logo} ${styles.t3con}`}
            role="img"
            aria-label="T3CON"
            data-testid="img-t3con-logo"
          />
        </Flex>
        {children}
        <Footer />
      </Flex>
    </Flex>
  );
}
