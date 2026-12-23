import React from 'react'
import styles from './Services.module.css'

interface ServiceCardProps {
  title: string;
  body: string;
}

const ServiceCard = ({ title, body }: ServiceCardProps) => {
  return <div className={styles.serviceCard}>
    <div className={styles.header}>
      {title}
    </div>
    <div className={styles.body}>
      {body}
    </div>
  </div>
}

export { ServiceCard }