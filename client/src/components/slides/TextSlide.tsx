import SlideFrame from "./SlideFrame";
import styles from "./slides.module.css";

interface TextSlideProps {
  content: string;
}

export default function TextSlide({ content }: TextSlideProps) {
  return (
    <SlideFrame>
      <div className={`${styles.content} ${styles.centered}`}>
        <p className={styles.statement}>{content}</p>
        <div className={styles.rule} aria-hidden />
      </div>
    </SlideFrame>
  );
}
