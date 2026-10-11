import { BriefcaseBusiness, House } from 'lucide-react'
import styles from './Hero.module.css'
import KoiPond from './KoiPond'

export default function Hero() {
  return (
    <main className={styles.page}>
      <section className={styles.hero} id="home" aria-label="Introduction">
        <nav className={styles.navigation} aria-label="Main navigation">
          <a className={styles.homeButton} href="#home" aria-label="Home" aria-current="page">
            <House aria-hidden="true" />
          </a>
          <button className={styles.workButton} type="button" disabled aria-label="Work is not available yet">
            <BriefcaseBusiness aria-hidden="true" />
          </button>
        </nav>
        <KoiPond />

        <div className={styles.introduction}>
          <p className={`${styles.copy} ${styles.greeting}`}>Hey,</p>
          <p className={styles.copy}>
            I'm Archie, a 19 year old{' '}
            <span className={styles.role}>SOFTWARE DEVELOPER</span> who lives
            somewhere between code and chaos. I build apps, mess with blockchains,
            and ship open source for fun. Scroll down, the good stuff is below.
          </p>
        </div>
      </section>
    </main>
  )
}
