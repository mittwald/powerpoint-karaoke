import {
  Button,
  Flex,
  IconChevronLeft,
  IconChevronRight,
  IconClose,
  Separator,
  Text,
} from "@mittwald/flow-react-components";
import styles from "./PresentationControls.module.css";

interface PresentationControlsProps {
  currentSlide: number;
  totalSlides: number;
  onPrevious: () => void;
  onNext: () => void;
  onExit: () => void;
}

export default function PresentationControls({
  currentSlide,
  totalSlides,
  onPrevious,
  onNext,
  onExit,
}: PresentationControlsProps) {
  return (
    <>
      <Flex
        align="center"
        paddingInline="m"
        paddingBlock="s"
        className={`${styles.bar} ${styles.counter}`}
      >
        <Text color="light-static" data-testid="text-slide-counter">
          {currentSlide + 1} / {totalSlides}
        </Text>
      </Flex>

      <Flex
        align="center"
        gap="xs"
        padding="xs"
        className={`${styles.bar} ${styles.navigation}`}
      >
        <Button
          aria-label="Previous slide"
          variant="plain"
          color="light-static"
          onPress={onPrevious}
          isDisabled={currentSlide === 0}
          data-testid="button-previous"
        >
          <IconChevronLeft />
        </Button>
        <Button
          aria-label="Next slide"
          variant="plain"
          color="light-static"
          onPress={onNext}
          isDisabled={currentSlide === totalSlides - 1}
          data-testid="button-next"
        >
          <IconChevronRight />
        </Button>
        <Separator orientation="vertical" className={styles.separator} />
        <Button
          aria-label="Exit presentation"
          variant="plain"
          color="light-static"
          onPress={onExit}
          data-testid="button-exit"
        >
          <IconClose />
        </Button>
      </Flex>
    </>
  );
}
