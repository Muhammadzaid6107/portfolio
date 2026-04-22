// portfolio.jsx
import React, { useEffect, useRef, useState } from 'react';
import './portfolio.css';

const Portfolio = () => {
  // --- Custom Cursor Logic ---
  const cursorRef = useRef(null);
  const ringRef = useRef(null);
  const mx = useRef(0);
  const my = useRef(0);
  const rx = useRef(0);
  const ry = useRef(0);
  const animFrameRef = useRef();

  useEffect(() => {
    const handleMouseMove = (e) => {
      mx.current = e.clientX;
      my.current = e.clientY;
      if (cursorRef.current) {
        cursorRef.current.style.left = mx.current + 'px';
        cursorRef.current.style.top = my.current + 'px';
      }
    };

    const animateRing = () => {
      rx.current += (mx.current - rx.current) * 0.12;
      ry.current += (my.current - ry.current) * 0.12;
      if (ringRef.current) {
        ringRef.current.style.left = rx.current + 'px';
        ringRef.current.style.top = ry.current + 'px';
      }
      animFrameRef.current = requestAnimationFrame(animateRing);
    };

    document.addEventListener('mousemove', handleMouseMove);
    animFrameRef.current = requestAnimationFrame(animateRing);

    // Cursor hover effects for interactive elements
    const interactiveElements = document.querySelectorAll('a, button, .skill-tag, .card-3d, .contact-link');
    const handleMouseEnter = () => {
      if (ringRef.current) ringRef.current.style.transform = 'translate(-50%,-50%) scale(1.8)';
      if (cursorRef.current) cursorRef.current.style.transform = 'translate(-50%,-50%) scale(0.5)';
    };
    const handleMouseLeave = () => {
      if (ringRef.current) ringRef.current.style.transform = 'translate(-50%,-50%) scale(1)';
      if (cursorRef.current) cursorRef.current.style.transform = 'translate(-50%,-50%) scale(1)';
    };
    
    interactiveElements.forEach(el => {
      el.addEventListener('mouseenter', handleMouseEnter);
      el.addEventListener('mouseleave', handleMouseLeave);
    });

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
      interactiveElements.forEach(el => {
        el.removeEventListener('mouseenter', handleMouseEnter);
        el.removeEventListener('mouseleave', handleMouseLeave);
      });
    };
  }, []);

  // --- Navbar Scroll Effect ---
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 60);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // --- 3D Card Tilt ---
  const cardRef = useRef(null);
  useEffect(() => {
    if (!cardRef.current) return;
    const handleMouseMove = (e) => {
      const rect = cardRef.current.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dx = (e.clientX - cx) / (rect.width / 2);
      const dy = (e.clientY - cy) / (rect.height / 2);
      cardRef.current.style.transform = `rotateY(${dx * 18}deg) rotateX(${-dy * 12}deg)`;
    };
    document.addEventListener('mousemove', handleMouseMove);
    return () => document.removeEventListener('mousemove', handleMouseMove);
  }, []);

  // --- Particle Canvas Background ---
  const canvasRef = useRef(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    let W = 0, H = 0;
    let particles = [];
    let animationId;

    const resize = () => {
      W = canvas.width = window.innerWidth;
      H = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', resize);
    resize();

    class Particle {
      constructor() {
        this.reset();
      }
      reset() {
        this.x = Math.random() * W;
        this.y = Math.random() * H;
        this.vx = (Math.random() - 0.5) * 0.3;
        this.vy = (Math.random() - 0.5) * 0.3;
        this.alpha = Math.random() * 0.5 + 0.1;
        this.size = Math.random() * 2 + 0.5;
        this.color = Math.random() > 0.5 ? '0,255,240' : '123,94,167';
      }
      update() {
        this.x += this.vx;
        this.y += this.vy;
        if (this.x < 0 || this.x > W || this.y < 0 || this.y > H) this.reset();
      }
      draw() {
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${this.color},${this.alpha})`;
        ctx.fill();
      }
    }

    for (let i = 0; i < 120; i++) particles.push(new Particle());

    const drawConnections = () => {
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const dx = particles[i].x - particles[j].x;
          const dy = particles[i].y - particles[j].y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 100) {
            ctx.beginPath();
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(particles[j].x, particles[j].y);
            ctx.strokeStyle = `rgba(0,255,240,${0.08 * (1 - dist / 100)})`;
            ctx.lineWidth = 0.5;
            ctx.stroke();
          }
        }
      }
    };

    const loop = () => {
      ctx.clearRect(0, 0, W, H);
      particles.forEach(p => {
        p.update();
        p.draw();
      });
      drawConnections();
      animationId = requestAnimationFrame(loop);
    };
    loop();

    return () => {
      window.removeEventListener('resize', resize);
      if (animationId) cancelAnimationFrame(animationId);
    };
  }, []);

  // --- Scroll Reveal and Bar Animation ---
  const revealRefs = useRef([]);
  useEffect(() => {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          // Animate bars when visible
          entry.target.querySelectorAll('.bar-fill').forEach(bar => {
            setTimeout(() => bar.classList.add('animated'), 200);
          });
        }
      });
    }, { threshold: 0.15 });
    
    revealRefs.current.forEach(el => {
      if (el) observer.observe(el);
    });
    
    return () => observer.disconnect();
  }, []);

  // --- Smooth scroll for anchor links ---
  useEffect(() => {
    const handleAnchorClick = (e) => {
      const target = e.target.closest('a');
      if (target && target.hash && target.hash.startsWith('#') && target.pathname === window.location.pathname) {
        e.preventDefault();
        const element = document.querySelector(target.hash);
        if (element) {
          element.scrollIntoView({ behavior: 'smooth' });
        }
      }
    };
    document.addEventListener('click', handleAnchorClick);
    return () => document.removeEventListener('click', handleAnchorClick);
  }, []);

  return (
    <>
      <div className="cursor" ref={cursorRef}></div>
      <div className="cursor-ring" ref={ringRef}></div>
      
      <canvas className="bg-canvas" ref={canvasRef}></canvas>
      
      <nav className={scrolled ? 'scrolled' : ''}>
        <div className="nav-inner">
          <a className="nav-logo" href="#">MZ_</a>
          <ul className="nav-links">
            <li><a href="#skills">Skills</a></li>
            <li><a href="#experience">Experience</a></li>
            <li><a href="#education">Education</a></li>
            <li><a href="#contact">Contact</a></li>
          </ul>
        </div>
      </nav>
      
      {/* HERO */}
      <section id="hero">
        <div className="container">
          <div className="hero-grid">
            <div>
              <div className="float-badge">
                <span className="float-badge-dot"></span>
                Available for opportunities
              </div>
              <div className="hero-tag">Full Stack Developer</div>
              <h1>Muhammad<span>Zaid.</span></h1>
              <p className="hero-desc">
                Building responsive, scalable web applications with modern front-end &amp; back-end technologies. Passionate about clean code and high-quality digital products.
              </p>
              <div className="hero-btns">
                <a href="#contact" className="btn btn-primary">Get in touch</a>
                <a href="#experience" className="btn btn-ghost">View work</a>
              </div>
            </div>
            <div className="hero-visual">
              <div className="card-3d" ref={cardRef}>
                <div className="card-face">
                  <div className="avatar">MZ</div>
                  <div className="card-name">Muhammad Zaid</div>
                  <div className="card-title">Full Stack Developer · Karachi</div>
                  <div className="card-stats">
                    <div className="stat">
                      <span className="stat-num">3+</span>
                      <span className="stat-label">Months at CYB360</span>
                    </div>
                    <div className="stat">
                      <span className="stat-num">2</span>
                      <span className="stat-label">Certifications</span>
                    </div>
                    <div className="stat">
                      <span className="stat-num">10+</span>
                      <span className="stat-label">Tech Skills</span>
                    </div>
                    <div className="stat">
                      <span className="stat-num">∞</span>
                      <span className="stat-label">Curiosity</span>
                    </div>
                  </div>
                  <div className="card-chips">
                    <span className="chip">React.js</span>
                    <span className="chip">Node.js</span>
                    <span className="chip">MySQL</span>
                    <span className="chip">REST APIs</span>
                    <span className="chip">MERN</span>
                  </div>
                </div>
                <div className="card-glow"></div>
              </div>
            </div>
          </div>
        </div>
      </section>
      
      <hr className="divider" />
      
      {/* SKILLS */}
      <section id="skills">
        <div className="container">
          <div className="reveal" ref={el => revealRefs.current[0] = el}>
            <div className="section-tag">Expertise</div>
            <h2>Skills &amp; Stack</h2>
            <p className="section-sub">Technologies I work with on a daily basis</p>
          </div>
          
          <div className="skills-grid reveal" ref={el => revealRefs.current[1] = el}>
            <div className="skill-card">
              <div className="skill-category"><span className="skill-icon">◈</span> Front-End</div>
              <div className="skill-list">
                <span className="skill-tag">HTML5</span>
                <span className="skill-tag">CSS3</span>
                <span className="skill-tag">JavaScript ES6+</span>
                <span className="skill-tag">React.js</span>
                <span className="skill-tag">Tailwind CSS</span>
                <span className="skill-tag">Sass / SCSS</span>
                <span className="skill-tag">Responsive Design</span>
              </div>
            </div>
            <div className="skill-card">
              <div className="skill-category"><span className="skill-icon">◉</span> Back-End</div>
              <div className="skill-list">
                <span className="skill-tag">Node.js</span>
                <span className="skill-tag">Express.js</span>
                <span className="skill-tag">RESTful APIs</span>
                <span className="skill-tag">Protected Routing</span>
                <span className="skill-tag">Server-side Dev</span>
              </div>
            </div>
            <div className="skill-card">
              <div className="skill-category"><span className="skill-icon">◎</span> Database &amp; Tools</div>
              <div className="skill-list">
                <span className="skill-tag">MySQL</span>
                <span className="skill-tag">Prisma ORM</span>
                <span className="skill-tag">Git</span>
                <span className="skill-tag">GitHub</span>
              </div>
            </div>
            <div className="skill-card">
              <div className="skill-category"><span className="skill-icon">◇</span> Soft Skills</div>
              <div className="skill-list">
                <span className="skill-tag">Problem Solving</span>
                <span className="skill-tag">Clean Code</span>
                <span className="skill-tag">Team Collaboration</span>
                <span className="skill-tag">Debugging</span>
                <span className="skill-tag">Continuous Learning</span>
              </div>
            </div>
          </div>
          
          {/* Proficiency bars - Fixed: removed TypeScript assertions */}
          <div className="bar-skills reveal" style={{ maxWidth: '600px', marginTop: '3rem' }} ref={el => revealRefs.current[2] = el}>
            <div className="bar-item">
              <div className="bar-head"><span>React.js</span><span className="bar-pct">90%</span></div>
              <div className="bar-track">
                <div className="bar-fill" style={{ '--w': '0.9' }}></div>
              </div>
            </div>
            <div className="bar-item">
              <div className="bar-head"><span>Node.js / Express</span><span className="bar-pct">80%</span></div>
              <div className="bar-track">
                <div className="bar-fill" style={{ '--w': '0.8' }}></div>
              </div>
            </div>
            <div className="bar-item">
              <div className="bar-head"><span>HTML / CSS / Tailwind</span><span className="bar-pct">95%</span></div>
              <div className="bar-track">
                <div className="bar-fill" style={{ '--w': '0.95' }}></div>
              </div>
            </div>
            <div className="bar-item">
              <div className="bar-head"><span>MySQL / Prisma</span><span className="bar-pct">75%</span></div>
              <div className="bar-track">
                <div className="bar-fill" style={{ '--w': '0.75' }}></div>
              </div>
            </div>
            <div className="bar-item">
              <div className="bar-head"><span>JavaScript ES6+</span><span className="bar-pct">88%</span></div>
              <div className="bar-track">
                <div className="bar-fill" style={{ '--w': '0.88' }}></div>
              </div>
            </div>
          </div>
        </div>
      </section>
      
      <hr className="divider" />
      
      {/* EXPERIENCE */}
      <section id="experience">
        <div className="container">
          <div className="reveal" ref={el => revealRefs.current[3] = el}>
            <div className="section-tag">Work History</div>
            <h2>Experience</h2>
            <p className="section-sub">Where I've contributed my skills</p>
          </div>
          
          <div className="timeline reveal" ref={el => revealRefs.current[4] = el}>
            <div className="timeline-item">
              <div className="timeline-badge">Current · 3+ Months</div>
              <div className="timeline-title">Front-End / Full Stack Developer</div>
              <div className="timeline-company">CYB360 (CYB Three Sixty) — Karachi</div>
              <ul className="timeline-desc">
                <li>Developed responsive UI components using React.js and modern CSS frameworks</li>
                <li>Integrated front-end applications with REST APIs</li>
                <li>Implemented protected routes and authentication-based navigation</li>
                <li>Collaborated with development teams to improve application performance and UX</li>
              </ul>
            </div>
            <div className="timeline-item">
              <div className="timeline-badge">Previous Experience</div>
              <div className="timeline-title">Front-End Web Developer</div>
              <div className="timeline-company">Freelance / Project-Based Work</div>
              <ul className="timeline-desc">
                <li>Designed and developed responsive web pages using HTML, CSS, and JavaScript</li>
                <li>Built dynamic interfaces using React.js</li>
                <li>Optimized websites for performance and mobile responsiveness</li>
                <li>Assisted in integrating front-end with backend APIs</li>
              </ul>
            </div>
          </div>
        </div>
      </section>
      
      <hr className="divider" />
      
      {/* EDUCATION & CERTS */}
      <section id="education">
        <div className="container">
          <div className="reveal" ref={el => revealRefs.current[5] = el}>
            <div className="section-tag">Learning</div>
            <h2>Education &amp; Certifications</h2>
            <p className="section-sub">My academic and professional training</p>
          </div>
          
          <div className="edu-grid reveal" ref={el => revealRefs.current[6] = el}>
            <div className="edu-card">
              <div className="edu-type">In Progress</div>
              <div className="edu-icon">🎓</div>
              <div className="edu-degree">Bachelor of Computer Science (BSCS)</div>
              <div className="edu-school">Currently Enrolled</div>
            </div>
            <div className="edu-card">
              <div className="edu-type">Certificate</div>
              <div className="edu-icon">⚡</div>
              <div className="edu-degree">MERN Stack Web Development</div>
              <div className="edu-school">UIT University</div>
            </div>
            <div className="edu-card">
              <div className="edu-type">Certificate</div>
              <div className="edu-icon">🌐</div>
              <div className="edu-degree">Full Stack Web Development</div>
              <div className="edu-school">AMI Education</div>
            </div>
          </div>
        </div>
      </section>
      
      <hr className="divider" />
      
      {/* CONTACT */}
      <section id="contact">
        <div className="container">
          <div className="contact-inner reveal" ref={el => revealRefs.current[7] = el}>
            <div className="section-tag" style={{ justifyContent: 'center' }}>Let's Connect</div>
            <h2>Get In Touch</h2>
            <p>Open to full-time roles, freelance work, and collaboration</p>
            <div className="contact-links">
              <a href="mailto:zaid.6107zaid@gmail.com" className="contact-link">
                <svg className="contact-link-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M21.75 6.75v10.5a2.25 2.25 0 01-2.25 2.25h-15a2.25 2.25 0 01-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25m19.5 0v.243a2.25 2.25 0 01-1.07 1.916l-7.5 4.615a2.25 2.25 0 01-2.36 0L3.32 8.91a2.25 2.25 0 01-1.07-1.916V6.75"/>
                </svg>
                zaid.6107zaid@gmail.com
              </a>
              <a href="tel:+923300237697" className="contact-link">
                <svg className="contact-link-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 6.75c0 8.284 6.716 15 15 15h2.25a2.25 2.25 0 002.25-2.25v-1.372c0-.516-.351-.966-.852-1.091l-4.423-1.106c-.44-.11-.902.055-1.173.417l-.97 1.293c-.282.376-.769.542-1.21.38a12.035 12.035 0 01-7.143-7.143c-.162-.441.004-.928.38-1.21l1.293-.97c.363-.271.527-.734.417-1.173L6.963 3.102a1.125 1.125 0 00-1.091-.852H4.5A2.25 2.25 0 002.25 4.5v2.25z"/>
                </svg>
                +92 330 0237697
              </a>
              <a href="https://github.com/Muhammadzaid6107" target="_blank" rel="noopener noreferrer" className="contact-link">
                <svg className="contact-link-icon" fill="currentColor" viewBox="0 0 24 24">
                  <path fillRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" clipRule="evenodd"/>
                </svg>
                github.com/Muhammadzaid6107
              </a>
              <a href="https://linkedin.com/in/zaid-mahmood-804061324/" target="_blank" rel="noopener noreferrer" className="contact-link">
                <svg className="contact-link-icon" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
                </svg>
                LinkedIn Profile
              </a>
            </div>
          </div>
        </div>
      </section>
      
      <footer>
        <div className="container">
          <p>Designed &amp; built by Muhammad Zaid · <span style={{ color: 'var(--neon)' }}>2025</span></p>
        </div>
      </footer>
    </>
  );
};

export default Portfolio;