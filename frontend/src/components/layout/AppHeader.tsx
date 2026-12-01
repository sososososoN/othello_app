import { Link, NavLink } from "react-router";
import styles from "./AppHeader.module.css";

export function AppHeader() {
  return (
    <header className={styles.header}>
      <div className={styles.inner}>
        <Link to="/" className={styles.brand}>
          <span aria-hidden="true" className={styles.logo}>
            <span className={styles.blackStone} />
            <span className={styles.whiteStone} />
          </span>
          <span>OTHELLO</span>
        </Link>
        <nav aria-label="メインナビゲーション" className={styles.navigation}>
          <NavLink
            to="/"
            end
            className={({ isActive }) => (isActive ? styles.activeLink : styles.link)}
          >
            対局
          </NavLink>
          <NavLink
            to="/learn"
            className={({ isActive }) => (isActive ? styles.activeLink : styles.link)}
          >
            学ぶ
          </NavLink>
        </nav>
      </div>
    </header>
  );
}
