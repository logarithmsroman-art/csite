"use client";

import Image from "next/image";
import styles from "./page.module.css";
import TopTicker from "@/components/TopTicker";
import { useState, useEffect } from "react";
import { getServices, getConfig, Service, AppConfig } from "@/lib/store";
import * as Icons from "lucide-react";

const ServiceIcon = ({ name }: { name: string }) => {
  const IconComponent = (Icons as any)[name] || Icons.Star;
  return <IconComponent className={styles.serviceIcon} />;
};

export default function Home() {
  const [activeFaq, setActiveFaq] = useState<number | null>(null);
  const [services, setServices] = useState<Service[]>([]);
  const [config, setConfig] = useState<AppConfig | null>(null);

  useEffect(() => {
    getServices().then(setServices);
    getConfig().then(setConfig);
  }, []);

  const faqs = [
    {
      question: "How can we prove it to you?",
      answer: "I can send you a personalized voice note, or we can jump on a live voice call before booking anything major. However, I won't do a video call for free—if you want a video call, there is a dedicated service for it."
    },
    {
      question: "Can I come over?",
      answer: "Yes. For high-end bookings or specific events, in-person meetings can be arranged. Contact me via the booking link to discuss details and verification."
    },
    {
      question: "How do I receive my service?",
      answer: "Once you book via WhatsApp, I'll provide you with a timeline. Most digital services like voice notes are delivered within 48 hours."
    },
    {
      question: "Is my privacy protected?",
      answer: "Absolutely. All calls and messages are strictly confidential. I value your privacy as much as my own."
    }
  ];

  const handleBook = (serviceName: string) => {
    const whatsappNumber = config?.whatsappNumber || "1234567890";
    const message = encodeURIComponent(`Hi Kyle, I'm interested in booking the "${serviceName}" service. Can we discuss the details?`);
    window.open(`https://wa.me/${whatsappNumber}?text=${message}`, "_blank");
  };

  return (
    <div className={styles.container}>
      <TopTicker />
      
      {/* Hero Section */}
      <section className={styles.hero}>
        <div className={styles.heroImageContainer}>
          <img src="/hero.jpg" className={styles.heroImage} alt="Kyle Krieger" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
        </div>
        <div className={styles.heroOverlay} />
        <div className={styles.heroContent}>
          <h1 className={styles.title}>Kyle Krieger</h1>
          <p className={styles.subtitle}>Book a personal video, message or live call with one of the world's most recognized icons.</p>
          <button className={styles.ctaButton} onClick={() => document.getElementById('services')?.scrollIntoView({ behavior: 'smooth' })}>
            View Services <Icons.ArrowRight size={20} />
          </button>
        </div>
      </section>

      {/* Partners / Social Proof Strip */}
      <section className={styles.partnersStrip}>
        <h3 className={styles.partnersTitle}>Appearing in Leading Brands</h3>
        <div className={styles.partnersLogos}>
          <div className={styles.partnerLogo}>OnlyFans</div>
          <div className={styles.partnerLogo}>JustFor.Fans</div>
          <div className={styles.partnerLogo}>Men.com</div>
          <div className={styles.partnerLogo}>OUT Mag</div>
          <div className={styles.partnerLogo}>Vogue</div>
        </div>
      </section>

      {/* Services Section */}
      <section id="services" className={styles.section}>
        <h2 className={styles.sectionTitle}>Exclusive <span>Services</span></h2>
        <div className={styles.servicesGrid}>
          {services.map((service) => (
            <div key={service.id} className={`${styles.serviceCard} glass-panel`} onClick={() => handleBook(service.name)}>
              <ServiceIcon name={service.iconName} />
              <h3 className={styles.serviceName}>{service.name}</h3>
              <p className={styles.serviceDesc}>{service.description}</p>
              <div className={styles.serviceFooter}>
                <span className={styles.servicePrice}>${service.price}</span>
                <button className={styles.bookButton}>Book Now</button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Community Impact Stats */}
      <section className={styles.statsSection}>
        <div className={styles.statItem}>
          <div className={styles.statNumber}>50K+</div>
          <div className={styles.statLabel}>Verified Fans</div>
        </div>
        <div className={styles.statItem}>
          <div className={styles.statNumber}>4.9/5</div>
          <div className={styles.statLabel}>Average Rating</div>
        </div>
        <div className={styles.statItem}>
          <div className={styles.statNumber}>10K+</div>
          <div className={styles.statLabel}>Premium Bookings</div>
        </div>
      </section>

      {/* How it Works */}
      <section className={styles.section} style={{ background: 'rgba(255,255,255,0.02)' }}>
        <h2 className={styles.sectionTitle}>Process <span>Overview</span></h2>
        <div className={styles.steps}>
          <div className={styles.step}>
            <div className={styles.stepNumber}><Icons.ShieldCheck size={28} /></div>
            <h3 className={styles.stepTitle}>Choose Service</h3>
            <p className={styles.stepDesc}>Select the interaction that fits your needs.</p>
          </div>
          <div className={styles.step}>
            <div className={styles.stepNumber}><Icons.MessageCircle size={28} /></div>
            <h3 className={styles.stepTitle}>WhatsApp Chat</h3>
            <p className={styles.stepDesc}>Connect directly to finalize details and timing.</p>
          </div>
          <div className={styles.step}>
            <div className={styles.stepNumber}><Icons.Zap size={28} /></div>
            <h3 className={styles.stepTitle}>Receive Service</h3>
            <p className={styles.stepDesc}>Experience a premium connection in 24-48 hours.</p>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className={`${styles.section} ${styles.faqSection}`}>
        <h2 className={styles.sectionTitle}>Common <span>Inquiries</span></h2>
        <div className={styles.faqList}>
          {faqs.map((faq, index) => (
            <div 
              key={index} 
              className={`${styles.faqItem} ${activeFaq === index ? styles.active : ""}`}
              onClick={() => setActiveFaq(activeFaq === index ? null : index)}
            >
              <div className={styles.faqQuestion}>
                {faq.question}
                <Icons.ChevronDown size={20} className={activeFaq === index ? styles.iconRotated : ""} />
              </div>
              <div className={styles.faqAnswer}>
                {faq.answer}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className={styles.footer}>
        <div className={styles.footerLogo}>KYLE <span>KRIEGER</span></div>
        <p>© {new Date().getFullYear()} Official Website. All Rights Reserved.</p>
        <p style={{ marginTop: '10px', fontSize: '0.8rem', opacity: 0.5 }}>Managed internally.</p>
      </footer>
    </div>
  );
}
