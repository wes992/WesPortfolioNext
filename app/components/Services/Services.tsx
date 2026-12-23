import React, { useEffect, useState } from 'react'
import { Header } from '../Header'
import { getServices } from '@/lib/firebase/services'


import styles from "./Services.module.css";
import { ServiceCard } from './ServiceCard';

const Services = () => {

  const [services, setServices] = useState<any[] | undefined>([]);

  useEffect(() => {
    const fetchItems = async () => {
      const items = await getServices();

      setServices(items);
    };

    fetchItems();
  }, []);
  return (
    <div className={styles.container}>
      {/* <Header
        number="02"
        title="Professional"
        subtitle="What I can help you build"
      /> */}
      <div className={styles.header}>What I can help you build</div>
      <div className={styles.servicesContainer}>
        {services?.map(({ title, value }, index) => <ServiceCard key={title + index} title={title} body={value} />)}
      </div>
    </div>
  )
}

export { Services }