import SlideFrame from "./SlideFrame";
import styles from "./slides.module.css";

interface QuoteSlideProps {
  quote: string;
  author?: string;
  authorTitle?: string;
}

export default function QuoteSlide({ quote, author, authorTitle }: QuoteSlideProps) {
  return (
    <SlideFrame>
      <div className={styles.content}>
        <figure className={styles.quote}>
          <blockquote className={styles.quoteText}>{quote}</blockquote>
          {author && (
            <figcaption>
              <p className={styles.quoteAuthor}>— {author}</p>
              {authorTitle && <p className={styles.quoteAuthorTitle}>{authorTitle}</p>}
            </figcaption>
          )}
        </figure>
      </div>
    </SlideFrame>
  );
}
