import { PrettyPrintDate } from "./PrettyDate";
import styles from "./VisitedCard.module.css";

export function VisitedCard({ date }: { date: Date }) {
  return (
    <p className={styles.visited}>
      Visited <PrettyPrintDate date={date} withDate={false} />
    </p>
  );
}
