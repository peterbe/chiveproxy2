import { Watch } from "react-loader-spinner";
import styles from "./LoadingSpinner.module.css";

export function LoadingSpinner() {
  return (
    <Watch
      visible={true}
      height="80"
      width="80"
      radius="48"
      color="rgb(45, 49, 56)"
      ariaLabel="watch-loading"
      wrapperStyle={{}}
      wrapperClass=""
    />
  );
}

/** Same icon, sized and colored to sit inline with the surrounding text. */
export function InlineLoadingSpinner() {
  return (
    <Watch
      visible={true}
      height="1em"
      width="1em"
      radius="45"
      color="currentColor"
      ariaLabel="loading"
      wrapperClass={styles.inline}
    />
  );
}
