import { useEffect, useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useMotionTemplate,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion';

function useFinePointer() {
  const [isFine, setIsFine] = useState(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  });

  useEffect(() => {
    if (!window.matchMedia) return undefined;
    const mq = window.matchMedia('(hover: hover) and (pointer: fine)');
    const onChange = (event) => setIsFine(event.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  return isFine;
}

export function ActiveNavLinks({ items }) {
  const [activeId, setActiveId] = useState(items[0]?.id ?? 'welcome');

  useEffect(() => {
    const sections = items
      .map((item) => document.getElementById(item.id))
      .filter(Boolean);

    if (sections.length === 0) return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target?.id) {
          setActiveId(visible[0].target.id);
        }
      },
      {
        rootMargin: '-25% 0px -55% 0px',
        threshold: [0.1, 0.35, 0.6],
      }
    );

    sections.forEach((sec) => observer.observe(sec));
    return () => observer.disconnect();
  }, [items]);

  return (
    <div className="nav-links">
      {items.map((item) => {
        const isActive = activeId === item.id;
        return (
          <a
            key={item.id}
            href={`#${item.id}`}
            className={`nav-link-item ${isActive ? 'is-active' : ''}`}
            onClick={() => setActiveId(item.id)}
          >
            <span>{item.label}</span>
            {isActive && (
              <motion.span
                layoutId="navbar-active-pill"
                className="nav-active-indicator"
                transition={{ type: 'spring', stiffness: 380, damping: 30 }}
              />
            )}
          </a>
        );
      })}
    </div>
  );
}

export function HeroAmbientBackdrop({ containerRef }) {
  const isFinePointer = useFinePointer();
  const mouseX = useMotionValue(50);
  const mouseY = useMotionValue(40);
  const smoothX = useSpring(mouseX, { stiffness: 70, damping: 24 });
  const smoothY = useSpring(mouseY, { stiffness: 70, damping: 24 });

  useEffect(() => {
    if (!isFinePointer || !containerRef.current) return undefined;
    const node = containerRef.current;

    const handleMove = (event) => {
      const rect = node.getBoundingClientRect();
      const x = ((event.clientX - rect.left) / rect.width) * 100;
      const y = ((event.clientY - rect.top) / rect.height) * 100;
      mouseX.set(Math.max(10, Math.min(90, x)));
      mouseY.set(Math.max(10, Math.min(90, y)));
    };

    node.addEventListener('pointermove', handleMove, { passive: true });
    return () => node.removeEventListener('pointermove', handleMove);
  }, [isFinePointer, containerRef, mouseX, mouseY]);

  const spotlightBg = useMotionTemplate`radial-gradient(520px circle at ${smoothX}% ${smoothY}%, rgba(59, 130, 246, 0.14), rgba(99, 102, 241, 0.06) 42%, transparent 72%)`;

  return (
    <div className="hero-ambient" aria-hidden="true">
      <motion.div
        className="hero-ambient-orb hero-ambient-orb--primary"
        animate={{
          x: [0, 28, -18, 0],
          y: [0, -22, 16, 0],
          scale: [1, 1.06, 0.96, 1],
        }}
        transition={{ duration: 14, repeat: Infinity, ease: 'easeInOut' }}
      />
      <motion.div
        className="hero-ambient-orb hero-ambient-orb--secondary"
        animate={{
          x: [0, -24, 20, 0],
          y: [0, 18, -20, 0],
          scale: [1, 0.95, 1.05, 1],
        }}
        transition={{ duration: 16, repeat: Infinity, ease: 'easeInOut' }}
      />
      {isFinePointer && (
        <motion.div
          className="hero-ambient-spotlight"
          style={{ background: spotlightBg }}
        />
      )}
    </div>
  );
}

export function RoleCycler({ roles }) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (!roles || roles.length <= 1) return undefined;
    const timer = window.setInterval(() => {
      setIndex((prev) => (prev + 1) % roles.length);
    }, 3200);
    return () => window.clearInterval(timer);
  }, [roles]);

  return (
    <div className="role-cycler" aria-live="polite">
      <AnimatePresence mode="wait">
        <motion.span
          key={roles[index]}
          className="role-cycler-text"
          initial={{ opacity: 0, y: 12, filter: 'blur(4px)' }}
          animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
          exit={{ opacity: 0, y: -12, filter: 'blur(4px)' }}
          transition={{ duration: 0.4, ease: 'easeOut' }}
        >
          {roles[index]}
        </motion.span>
      </AnimatePresence>
    </div>
  );
}

export function ParallaxHeroPhoto({ src, alt }) {
  const frameRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: frameRef,
    offset: ['start end', 'end start'],
  });
  const parallaxY = useTransform(scrollYProgress, [0, 1], [-14, 22]);

  return (
    <div ref={frameRef} className="hero-photo-frame">
      <motion.div style={{ y: parallaxY }}>
        <motion.img
          className="hero-photo"
          src={src}
          alt={alt}
          animate={{ y: [0, -10, 0] }}
          transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
          whileHover={{ rotate: -1.5, scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
        />
      </motion.div>
    </div>
  );
}

export function TiltProjectCard({ children, variants }) {
  const isFinePointer = useFinePointer();
  const cardRef = useRef(null);
  const rotateX = useMotionValue(0);
  const rotateY = useMotionValue(0);
  const glowX = useMotionValue(50);
  const glowY = useMotionValue(50);

  const springX = useSpring(rotateX, { stiffness: 220, damping: 22 });
  const springY = useSpring(rotateY, { stiffness: 220, damping: 22 });
  const glowBg = useMotionTemplate`radial-gradient(360px circle at ${glowX}% ${glowY}%, rgba(59, 130, 246, 0.14), transparent 70%)`;

  const handlePointerMove = (event) => {
    if (!isFinePointer || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const px = (event.clientX - rect.left) / rect.width;
    const py = (event.clientY - rect.top) / rect.height;
    rotateX.set((0.5 - py) * 6);
    rotateY.set((px - 0.5) * 6);
    glowX.set(px * 100);
    glowY.set(py * 100);
  };

  const handlePointerLeave = () => {
    rotateX.set(0);
    rotateY.set(0);
  };

  return (
    <motion.div
      ref={cardRef}
      className="project-card"
      variants={variants}
      style={
        isFinePointer
          ? { rotateX: springX, rotateY: springY, transformPerspective: 900 }
          : undefined
      }
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      whileTap={{ scale: 0.985 }}
    >
      {isFinePointer && (
        <motion.div
          className="project-card-glow"
          style={{ background: glowBg }}
          aria-hidden="true"
        />
      )}
      {children}
    </motion.div>
  );
}

export function ProjectCarousel({ images }) {
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    if (!images || images.length <= 1) return undefined;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % images.length);
    }, 4200);
    return () => window.clearInterval(timer);
  }, [images]);

  if (!images || images.length === 0) return null;

  if (images.length === 1) {
    return (
      <div className="project-carousel project-carousel--single">
        <img src={images[0].src} alt={images[0].alt} className="project-carousel-img" />
      </div>
    );
  }

  return (
    <div className="project-carousel">
      <div className="project-carousel-viewport">
        <AnimatePresence mode="wait">
          <motion.img
            key={images[activeIndex].src}
            src={images[activeIndex].src}
            alt={images[activeIndex].alt}
            className="project-carousel-img"
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -24 }}
            transition={{ duration: 0.35, ease: 'easeOut' }}
            drag="x"
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.25}
            onDragEnd={(_, info) => {
              if (info.offset.x < -40) {
                setActiveIndex((prev) => (prev + 1) % images.length);
              } else if (info.offset.x > 40) {
                setActiveIndex((prev) => (prev - 1 + images.length) % images.length);
              }
            }}
          />
        </AnimatePresence>
      </div>
      <div className="project-carousel-dots" role="tablist" aria-label="Project screenshots">
        {images.map((img, idx) => (
          <button
            key={img.src}
            type="button"
            role="tab"
            aria-selected={idx === activeIndex}
            aria-label={`View screenshot ${idx + 1}`}
            className={`project-carousel-dot ${idx === activeIndex ? 'is-active' : ''}`}
            onClick={() => setActiveIndex(idx)}
          />
        ))}
      </div>
    </div>
  );
}

export function SkillsMarquee({ skillGroups }) {
  const allSkills = skillGroups.flatMap((group) =>
    group.skills.map((skill) => ({
      ...skill,
      category: group.title.replace(/^[^\s]+\s/, ''),
    }))
  );

  const midpoint = Math.ceil(allSkills.length / 2);
  const topRow = allSkills.slice(0, midpoint);
  const bottomRow = allSkills.slice(midpoint);

  return (
    <div className="skills-marquee-wrapper" aria-label="Animated skills showcase">
      <div className="skills-marquee-row skills-marquee-row--left">
        <div className="skills-marquee-track">
          {[...topRow, ...topRow, ...topRow].map((skill, idx) => {
            const Icon = skill.icon;
            return (
              <div className="skill-card skill-card--marquee" key={`top-${skill.name}-${idx}`}>
                <Icon className={`skill-icon ${skill.style}`} size={34} aria-hidden="true" />
                <span className="skill-name">{skill.name}</span>
              </div>
            );
          })}
        </div>
      </div>

      <div className="skills-marquee-row skills-marquee-row--right">
        <div className="skills-marquee-track">
          {[...bottomRow, ...bottomRow, ...bottomRow].map((skill, idx) => {
            const Icon = skill.icon;
            return (
              <div className="skill-card skill-card--marquee" key={`bot-${skill.name}-${idx}`}>
                <Icon className={`skill-icon ${skill.style}`} size={34} aria-hidden="true" />
                <span className="skill-name">{skill.name}</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
