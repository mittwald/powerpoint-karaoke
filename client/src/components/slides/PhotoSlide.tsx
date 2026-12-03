import { Flex, Link, Text } from "@mittwald/flow-react-components";
import SlideFrame from "./SlideFrame";
import styles from "./slides.module.css";

interface PhotoSlideProps {
  content: string;
  imageUrl: string;
  photoAuthorName?: string;
  photoAuthorUsername?: string;
  photoAuthorUrl?: string;
  photoUrl?: string;
}

export default function PhotoSlide({
  content,
  imageUrl,
  photoAuthorName,
  photoAuthorUrl,
  photoUrl,
}: PhotoSlideProps) {
  return (
    <SlideFrame className={styles.photoSlide}>
      <img src={imageUrl} alt={content} className={styles.photo} />
      <div className={styles.photoShade} aria-hidden />

      {photoAuthorName && (
        <Flex
          align="center"
          gap="xs"
          paddingInline="s"
          paddingBlock="xs"
          className={styles.attribution}
        >
          <Text color="light-static">
            Photo by{" "}
            {photoAuthorUrl ? (
              <Link href={photoAuthorUrl} target="_blank" color="light-static">
                {photoAuthorName}
              </Link>
            ) : (
              <strong>{photoAuthorName}</strong>
            )}{" "}
            on{" "}
            {photoUrl ? (
              <Link href={photoUrl} target="_blank" color="light-static">
                Unsplash
              </Link>
            ) : (
              "Unsplash"
            )}
          </Text>
        </Flex>
      )}
    </SlideFrame>
  );
}
