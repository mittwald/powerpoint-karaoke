import SlideFrame from "./SlideFrame";
import styles from "./slides.module.css";

interface TitleSlideProps {
  content: string;
}

function Ornament() {
  return (
    <div className={styles.ornament} aria-hidden>
      <span className={styles.ornamentDot} />
    </div>
  );
}

export default function TitleSlide({ content }: TitleSlideProps) {
  return (
    <SlideFrame>
      <div className={`${styles.glow} ${styles.glowTop}`} aria-hidden />
      <div className={`${styles.glow} ${styles.glowBottom}`} aria-hidden />

      <div className={`${styles.content} ${styles.centered}`}>
        <Ornament />
        <h1 className={styles.title}>{content}</h1>
        <Ornament />
        <p className={styles.subtitle}>PowerPoint Karaoke</p>
      </div>
    </SlideFrame>
  );
}
