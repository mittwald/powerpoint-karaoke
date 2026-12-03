import SlideFrame from "./SlideFrame";
import styles from "./slides.module.css";

interface BioSlideProps {
  content: string;
  bio?: string;
  facts?: string[];
}

export default function BioSlide({ content, bio, facts }: BioSlideProps) {
  const displayedFacts = facts?.slice(0, 3) ?? [];

  return (
    <SlideFrame>
      <div className={`${styles.content} ${styles.centered}`}>
        <h2 className={styles.bioName}>{content}</h2>
        <div className={styles.rule} aria-hidden />
        {bio && <p className={styles.bioText}>{bio}</p>}

        {displayedFacts.length > 0 && (
          <>
            <h3 className={styles.factsHeading}>Fun Facts</h3>
            <ol className={styles.facts}>
              {displayedFacts.map((fact, index) => (
                <li key={index} className={styles.fact}>
                  {fact}
                </li>
              ))}
            </ol>
          </>
        )}
      </div>
    </SlideFrame>
  );
}
