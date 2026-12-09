import Link from 'next/link'

import styles from './not-found.module.css'

export default function NotFound(): JSX.Element {
  return (
    <main className={styles.page}>
      <span className={styles.brand}>SignalorAI</span>
      <div>
        <h1 className={styles.title}>Page not found</h1>
        <p className={styles.text}>
          The page you&apos;re looking for doesn&apos;t exist or has moved.
        </p>
      </div>
      <Link href="/dashboard" className={styles.cta}>
        Back to dashboard
      </Link>
    </main>
  )
}
