import { Mail } from 'lucide-react'
import { FaLinkedinIn } from 'react-icons/fa6'
import { SiGithub, SiTelegram, SiX } from 'react-icons/si'
import './Contact.css'

const EMAIL = 'archiehashani94@gmail.com'

const LINKS = [
  { label: 'X', href: 'https://x.com/ArchieHashani', Icon: SiX },
  { label: 'LinkedIn', href: 'https://www.linkedin.com/in/archie-hashani/', Icon: FaLinkedinIn },
  { label: 'GitHub', href: 'https://github.com/archiehashani94', Icon: SiGithub },
  { label: 'Telegram', href: 'https://t.me/archie_who', Icon: SiTelegram },
]

export default function Contact() {
  return (
    <section className="contact fade-in-section" id="contact" aria-labelledby="contact-heading">
      <div className="contact__panel">
        <h2 className="section-heading contact__heading" id="contact-heading">
          Hit me up.
        </h2>
        <p className="contact__text">
          Pitch me, hire me, or tell me which line of my code to fix first.
        </p>

        <a className="contact__email" href={`mailto:${EMAIL}`}>
          <span className="contact__logo">
            <Mail aria-hidden="true" />
          </span>
          {EMAIL}
        </a>

        <ul className="contact__links" aria-label="Social links">
          {LINKS.map(({ label, href, Icon }) => (
            <li key={label}>
              <a className="contact__link" href={href} target="_blank" rel="noopener noreferrer">
                <span className="contact__logo">
                  <Icon aria-hidden="true" focusable="false" />
                </span>
                {label}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
