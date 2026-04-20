"use client";

import { useEffect, useState } from "react";
import styles from "./TopTicker.module.css";
import { getServices, Service } from "@/lib/store";

export default function TopTicker() {
  const [services, setServices] = useState<Service[]>([]);

  useEffect(() => {
    // Load dynamically from IndexedDB store so changes in admin sync here
    getServices().then(setServices);
  }, []);

  // Show nothing until mounted to avoid hydration errors
  if (services.length === 0) return <div className={styles.tickerContainer} style={{ minHeight: '45px' }} />;

  const marqueeContent = [...services, ...services, ...services];

  return (
    <div className={styles.tickerContainer}>
      <div className={styles.tickerTrack}>
        <div className={styles.tickerContent}>
            {marqueeContent.map((service, index) => (
            <div key={`first-${index}`} className={styles.tickerItem}>
                <span className={styles.separator}>✦</span>
                <span>{service.name}</span>
                <span className={styles.tickerPrice}>${service.price}</span>
            </div>
            ))}
        </div>
        <div className={styles.tickerContent}>
            {marqueeContent.map((service, index) => (
            <div key={`second-${index}`} className={styles.tickerItem}>
                <span className={styles.separator}>✦</span>
                <span>{service.name}</span>
                <span className={styles.tickerPrice}>${service.price}</span>
            </div>
            ))}
        </div>
      </div>
    </div>
  );
}
