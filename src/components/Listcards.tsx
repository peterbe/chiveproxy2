import { Link } from "react-router";
import { useIntersectionObserver } from "usehooks-ts";
import styles from "./Listcards.module.css";
import { PrettyPrintDate } from "./PrettyDate";
import { PrettyPicture } from "./PrettyPicture";
import { VisitedCard } from "./VisitedCard";
import { useCard } from "@/hooks/useCard";
import { useImagePreloader } from "@/hooks/useImagePreloader";
import { useVisited } from "@/hooks/useRememberVisited";

import type { Card } from "@/types";

export function Listcards({ cards, preloadCards = 0 }: { cards: Card[]; preloadCards?: number }) {
  const visited = useVisited();
  return (
    <div className={styles.listCards}>
      {cards.map((card, i) => (
        <ArticleCard
          key={card.id}
          card={card}
          preload={Boolean(preloadCards && i < preloadCards)}
          visited={visited[card.uri]}
        />
      ))}
    </div>
  );
}

export function NoCardsFound() {
  return (
    <div className={styles.listCards}>
      <p>No cards found.</p>
    </div>
  );
}

function ArticleCard({ card, preload, visited }: { card: Card; preload: boolean; visited?: Date }) {
  const { isIntersecting, ref } = useIntersectionObserver({
    threshold: 0.5,
  });
  return (
    <article ref={ref} className={visited ? styles.visited : undefined}>
      {(preload || isIntersecting) && <PreloadCard uri={card.uri} />}
      <h2>
        <Link to={`/${card.uri}`} viewTransition>
          {card.text_headline ? (
            <span dangerouslySetInnerHTML={{ __html: card.text_headline }} />
          ) : (
            card.text
          )}
        </Link>
      </h2>
      {visited && <VisitedCard date={visited} />}
      {<small>({card.count_pictures} pictures)</small>}

      <Link to={`/${card.uri}`} viewTransition>
        <PrettyPicture src={card.img} alt={card.text} />
      </Link>
      <p>
        <small>
          <PrettyPrintDate date={card.created} withDate={false} />
        </small>
      </p>
    </article>
  );
}

function PreloadCard({ uri }: { uri: number }) {
  const { data, isError } = useCard(uri);

  if (data) {
    const pictureUrls = data.pictures.filter((p) => !p.mp4src).map((picture) => picture.img);
    return <PreloadPictureUrls urls={pictureUrls} />;
  } else if (isError) {
    console.log("Preload failed", uri);
  }
  return null;
}

function PreloadPictureUrls({ urls }: { urls: string[] }) {
  const { failed, total, done } = useImagePreloader(urls);
  if (failed) {
    console.warn(`Failed ${failed} images to preload`, urls);
  } else if (done) {
    console.log(`Successfully preloaded ${total} images`);
  }
  return null;
}
