import { Download } from 'lucide-react'
import styles from './Hero.module.css'
import KoiPond from './KoiPond'

export default function Hero() {
  return (
    <main className={styles.page}>
      <section className={styles.hero} id="home" aria-label="Introduction">
        <KoiPond />
        <p className={styles.pondCaption}>
          Every fish is something I built. Poke one. The pond’s not full yet.
        </p>

        <div className={styles.introduction}>
          <p className={`${styles.copy} ${styles.greeting}`}>Hey,</p>
          <p className={styles.copy}>
            I'm Archie, a 19 year old{' '}
            <span className={styles.role}>AI ENGINEER</span> who lives
            somewhere between code and chaos. I build apps, mess with blockchains,
            and ship open source for fun. Scroll down, the good stuff is below.
          </p>
          <div className={styles.actions}>
            <a className={styles.resumeButton} href="/resume.pdf" target="_blank" rel="noopener noreferrer">
              <Download aria-hidden="true" />
              Résumé
            </a>
          </div>
        </div>
      </section>
    </main>
  )
}
