import styles from "./Logo.module.css";

type Props = {
  /** "light" for dark backgrounds, "dark" for cream/white backgrounds. */
  tone?: "light" | "dark";
  className?: string;
};

export default function Logo({ tone = "light", className = "" }: Props) {
  return (
    <span className={`${styles.logo} ${styles[tone]} ${className}`}>
      {/* Supplied brand mark. It has a transparent star and a navy base, so it
          is drawn straight onto the surface with no plate behind it. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/media/logo.png"
        alt=""
        width={64}
        height={48}
        decoding="async"
        className={styles.mark}
      />
      <span className={styles.word}>
        kodiaway<sup>&#174;</sup>
      </span>
    </span>
  );
}
