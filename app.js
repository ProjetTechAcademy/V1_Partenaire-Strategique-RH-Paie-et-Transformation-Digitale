// Variables globales
let currentTheme = 'light';
let particlesCount = 30;

// Initialisation de l'application
document.addEventListener('DOMContentLoaded', function() {
    initializeTheme();
    initializeParticles();
    initializeNavigation();
    initializeScrollAnimations();
    initializeSkillBars();
    initializeContactForm();
    initializePDFDownload();
    initializeMobileNavigation();
    
    // S'assurer que les sections sont visibles dès le début
    setTimeout(() => {
        document.querySelectorAll('.section').forEach(section => {
            section.style.opacity = '1';
        });
    }, 500);
});

// Gestion du thème - FIX: Correction de la fonction de thème
function initializeTheme() {
    const themeToggle = document.getElementById('themeToggle');
    
    // Détecter le thème préféré du système
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    const savedTheme = localStorage.getItem('cv-theme') || (prefersDark ? 'dark' : 'light');
    
    currentTheme = savedTheme;
    setTheme(currentTheme);
    
    if (themeToggle) {
        themeToggle.addEventListener('click', function(e) {
            e.preventDefault();
            currentTheme = currentTheme === 'light' ? 'dark' : 'light';
            setTheme(currentTheme);
        });
    }
}

function setTheme(theme) {
    currentTheme = theme;
    
    // Appliquer le thème au document
    document.documentElement.setAttribute('data-color-scheme', theme);
    document.body.setAttribute('data-color-scheme', theme);
    
    const themeToggle = document.getElementById('themeToggle');
    if (themeToggle) {
        const icon = themeToggle.querySelector('i');
        
        if (theme === 'dark') {
            icon.className = 'fas fa-sun';
            themeToggle.style.background = 'var(--color-surface)';
        } else {
            icon.className = 'fas fa-moon';
            themeToggle.style.background = 'var(--color-surface)';
        }
        
        // Animation du toggle
        themeToggle.style.transform = 'rotate(360deg)';
        setTimeout(() => {
            themeToggle.style.transform = 'rotate(0deg)';
        }, 300);
    }
    
    // Sauvegarder le thème
    localStorage.setItem('cv-theme', theme);
    
    console.log(`Thème changé pour: ${theme}`);
}

// Gestion des particules flottantes
function initializeParticles() {
    const particlesContainer = document.getElementById('particles');
    if (!particlesContainer) return;
    
    for (let i = 0; i < particlesCount; i++) {
        createParticle(particlesContainer);
    }
}

function createParticle(container) {
    const particle = document.createElement('div');
    particle.className = 'particle';
    
    // Taille aléatoire
    const size = Math.random() * 6 + 2;
    particle.style.width = size + 'px';
    particle.style.height = size + 'px';
    
    // Position aléatoire
    particle.style.left = Math.random() * 100 + '%';
    particle.style.top = Math.random() * 100 + '%';
    
    // Délai d'animation aléatoire
    particle.style.animationDelay = Math.random() * 6 + 's';
    particle.style.animationDuration = (Math.random() * 4 + 4) + 's';
    
    container.appendChild(particle);
    
    // Suppression et recréation pour un effet continu
    setTimeout(() => {
        if (particle.parentNode) {
            particle.parentNode.removeChild(particle);
            createParticle(container);
        }
    }, (Math.random() * 10 + 10) * 1000);
}

// Navigation et smooth scrolling - FIX: Amélioration de la navigation
function initializeNavigation() {
    const navLinks = document.querySelectorAll('.nav-link');
    const sections = document.querySelectorAll('.section');
    
    // S'assurer que la navigation latérale est visible au chargement
    const sidebarNav = document.getElementById('sidebarNav');
    if (sidebarNav && window.innerWidth > 1024) {
        sidebarNav.style.visibility = 'visible';
        sidebarNav.style.opacity = '1';
        sidebarNav.style.transform = 'translateY(-50%)';
    }
    
    // Gestion du clic sur les liens de navigation
    navLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            
            const targetId = this.getAttribute('href').substring(1);
            const targetSection = document.getElementById(targetId);
            
            if (targetSection) {
                // Smooth scroll vers la section
                const yOffset = -100; // Offset pour le header sticky
                const y = targetSection.getBoundingClientRect().top + window.pageYOffset + yOffset;
                
                window.scrollTo({
                    top: y,
                    behavior: 'smooth'
                });
                
                // Mise à jour de l'état actif
                updateActiveNavLink(this);
                
                // Fermer le menu mobile si ouvert
                if (window.innerWidth <= 1024) {
                    const sidebar = document.getElementById('sidebarNav');
                    const mobileBtn = document.querySelector('.mobile-menu-btn');
                    
                    if (sidebar && mobileBtn) {
                        sidebar.classList.remove('mobile-open');
                        const icon = mobileBtn.querySelector('i');
                        if (icon) icon.className = 'fas fa-bars';
                    }
                }
            }
        });
    });
    
    // Détection de la section visible au scroll
    window.addEventListener('scroll', throttle(() => {
        updateActiveNavOnScroll();
    }, 100));
    
    // Initialiser le premier lien comme actif
    if (navLinks.length > 0) {
        navLinks[0].classList.add('active');
    }
}

function updateActiveNavLink(activeLink) {
    const navLinks = document.querySelectorAll('.nav-link');
    navLinks.forEach(link => link.classList.remove('active'));
    activeLink.classList.add('active');
}

function updateActiveNavOnScroll() {
    const sections = document.querySelectorAll('.section');
    const navLinks = document.querySelectorAll('.nav-link');
    
    let current = '';
    
    sections.forEach(section => {
        const sectionTop = section.offsetTop;
        const sectionHeight = section.clientHeight;
        
        if (pageYOffset >= sectionTop - 200) {
            current = section.getAttribute('id');
        }
    });
    
    navLinks.forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('data-section') === current) {
            link.classList.add('active');
        }
    });
}

// Animations au scroll
function initializeScrollAnimations() {
    const sections = document.querySelectorAll('.section');
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                
                // Animation spécifique pour les cartes d'expertise
                if (entry.target.id === 'profil') {
                    setTimeout(() => animateExpertiseCards(), 200);
                }
                
                // Animation des éléments de timeline
                if (entry.target.id === 'experience') {
                    setTimeout(() => animateTimelineItems(), 200);
                }
                
                // Animation des cartes de formation
                if (entry.target.id === 'formation') {
                    setTimeout(() => animateFormationCards(), 200);
                }
                
                // Animation des centres d'intérêt
                if (entry.target.id === 'interets') {
                    setTimeout(() => animateInteretCards(), 200);
                }
            }
        });
    }, {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    });
    
    sections.forEach(section => {
        observer.observe(section);
    });
}

function animateExpertiseCards() {
    const cards = document.querySelectorAll('.expertise-card');
    cards.forEach((card, index) => {
        setTimeout(() => {
            card.style.opacity = '0';
            card.style.transform = 'translateY(30px)';
            card.style.transition = 'all 0.6s ease-out';
            
            setTimeout(() => {
                card.style.opacity = '1';
                card.style.transform = 'translateY(0)';
            }, 50);
        }, index * 100);
    });
}

function animateTimelineItems() {
    const items = document.querySelectorAll('.timeline-item');
    items.forEach((item, index) => {
        setTimeout(() => {
            item.style.opacity = '0';
            item.style.transform = 'translateX(-50px)';
            item.style.transition = 'all 0.6s ease-out';
            
            setTimeout(() => {
                item.style.opacity = '1';
                item.style.transform = 'translateX(0)';
            }, 50);
        }, index * 150);
    });
}

function animateFormationCards() {
    const cards = document.querySelectorAll('.formation-card');
    cards.forEach((card, index) => {
        setTimeout(() => {
            card.style.opacity = '0';
            card.style.transform = 'scale(0.8) translateY(30px)';
            card.style.transition = 'all 0.6s ease-out';
            
            setTimeout(() => {
                card.style.opacity = '1';
                card.style.transform = 'scale(1) translateY(0)';
            }, 50);
        }, index * 200);
    });
}

function animateInteretCards() {
    const cards = document.querySelectorAll('.interet-card');
    cards.forEach((card, index) => {
        setTimeout(() => {
            card.style.opacity = '0';
            card.style.transform = 'rotate(-5deg) scale(0.9)';
            card.style.transition = 'all 0.6s ease-out';
            
            setTimeout(() => {
                card.style.opacity = '1';
                card.style.transform = 'rotate(0deg) scale(1)';
            }, 50);
        }, index * 100);
    });
}

// Animation des barres de compétences - FIX: Amélioration du déclenchement
function initializeSkillBars() {
    const skillSection = document.getElementById('competences');
    
    if (!skillSection) return;
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                setTimeout(() => {
                    animateSkillBars();
                }, 500);
                observer.unobserve(entry.target);
            }
        });
    }, { 
        threshold: 0.3,
        rootMargin: '0px 0px -100px 0px'
    });
    
    observer.observe(skillSection);
}

function animateSkillBars() {
    const skillProgressBars = document.querySelectorAll('.skill-progress');
    
    skillProgressBars.forEach((bar, index) => {
        const percentage = bar.getAttribute('data-percent');
        
        setTimeout(() => {
            bar.style.width = percentage + '%';
        }, index * 200);
    });
}

// Gestion du formulaire de contact - FIX: Amélioration de la gestion
function initializeContactForm() {
    const contactForm = document.getElementById('contactForm');
    
    if (!contactForm) return;
    
    contactForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        // Validation des champs
        const name = document.getElementById('name').value.trim();
        const email = document.getElementById('email').value.trim();
        const subject = document.getElementById('subject').value.trim();
        const message = document.getElementById('message').value.trim();
        
        if (!name || !email || !subject || !message) {
            showNotification('Veuillez remplir tous les champs obligatoires.', 'error');
            return;
        }
        
        // Animation de soumission
        const submitBtn = contactForm.querySelector('button[type="submit"]');
        const originalText = submitBtn.innerHTML;
        
        submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Envoi en cours...';
        submitBtn.disabled = true;
        
        // Simulation d'envoi
        setTimeout(() => {
            submitBtn.innerHTML = '<i class="fas fa-check"></i> Message envoyé !';
            submitBtn.style.background = 'var(--color-success)';
            
            setTimeout(() => {
                submitBtn.innerHTML = originalText;
                submitBtn.disabled = false;
                submitBtn.style.background = '';
                contactForm.reset();
                
                // Affichage d'un message de succès
                showNotification('Message envoyé avec succès ! Mathilde vous répondra dans les plus brefs délais.', 'success');
            }, 2000);
        }, 1500);
    });
}

// Téléchargement PDF - FIX: Amélioration de la simulation
function initializePDFDownload() {
    const downloadBtn = document.getElementById('downloadPDF');
    
    if (!downloadBtn) return;
    
    downloadBtn.addEventListener('click', function(e) {
        e.preventDefault();
        
        // Animation du bouton
        const originalText = this.innerHTML;
        this.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Génération du PDF...';
        this.disabled = true;
        
        // Simulation de génération PDF
        setTimeout(() => {
            this.innerHTML = '<i class="fas fa-check"></i> PDF généré !';
            
            setTimeout(() => {
                this.innerHTML = originalText;
                this.disabled = false;
                
                showNotification('Le CV PDF a été généré avec succès !', 'success');
                
                // Simulation du téléchargement - ici vous pourriez intégrer une vraie génération PDF
                console.log('Téléchargement du CV en PDF simulé');
            }, 1500);
        }, 2000);
    });
}

// Navigation mobile - FIX: Amélioration de la navigation mobile
function initializeMobileNavigation() {
    // Créer un bouton de menu mobile
    const mobileMenuBtn = document.createElement('button');
    mobileMenuBtn.className = 'mobile-menu-btn';
    mobileMenuBtn.innerHTML = '<i class="fas fa-bars"></i>';
    mobileMenuBtn.setAttribute('aria-label', 'Menu de navigation');
    
    // Styles inline pour s'assurer de la visibilité
    mobileMenuBtn.style.position = 'fixed';
    mobileMenuBtn.style.top = '20px';
    mobileMenuBtn.style.left = '20px';
    mobileMenuBtn.style.zIndex = '1001';
    mobileMenuBtn.style.background = 'var(--color-surface)';
    mobileMenuBtn.style.border = '1px solid var(--color-border)';
    mobileMenuBtn.style.borderRadius = '50%';
    mobileMenuBtn.style.width = '50px';
    mobileMenuBtn.style.height = '50px';
    mobileMenuBtn.style.display = 'none';
    mobileMenuBtn.style.alignItems = 'center';
    mobileMenuBtn.style.justifyContent = 'center';
    mobileMenuBtn.style.cursor = 'pointer';
    mobileMenuBtn.style.boxShadow = 'var(--shadow-lg)';
    mobileMenuBtn.style.transition = 'all 0.3s ease';
    
    document.body.appendChild(mobileMenuBtn);
    
    // Gestion responsive
    function handleResize() {
        const sidebar = document.getElementById('sidebarNav');
        
        if (window.innerWidth <= 1024) {
            mobileMenuBtn.style.display = 'flex';
            if (sidebar) sidebar.classList.remove('mobile-open');
        } else {
            mobileMenuBtn.style.display = 'none';
            if (sidebar) sidebar.classList.remove('mobile-open');
        }
    }
    
    window.addEventListener('resize', handleResize);
    handleResize();
    
    // Toggle du menu mobile
    mobileMenuBtn.addEventListener('click', function(e) {
        e.preventDefault();
        
        const sidebar = document.getElementById('sidebarNav');
        if (!sidebar) return;
        
        sidebar.classList.toggle('mobile-open');
        
        const icon = this.querySelector('i');
        if (sidebar.classList.contains('mobile-open')) {
            icon.className = 'fas fa-times';
            this.setAttribute('aria-label', 'Fermer le menu');
        } else {
            icon.className = 'fas fa-bars';
            this.setAttribute('aria-label', 'Ouvrir le menu');
        }
    });
    
    // Fermer le menu mobile lors du clic à l'extérieur
    document.addEventListener('click', function(e) {
        const sidebar = document.getElementById('sidebarNav');
        if (!sidebar || !sidebar.classList.contains('mobile-open')) return;
        
        if (!sidebar.contains(e.target) && !mobileMenuBtn.contains(e.target)) {
            sidebar.classList.remove('mobile-open');
            const icon = mobileMenuBtn.querySelector('i');
            if (icon) icon.className = 'fas fa-bars';
            mobileMenuBtn.setAttribute('aria-label', 'Ouvrir le menu');
        }
    });
}

// Fonction utilitaire pour les notifications
function showNotification(message, type = 'info') {
    // Supprimer les notifications existantes
    const existingNotifications = document.querySelectorAll('.notification');
    existingNotifications.forEach(notif => notif.remove());
    
    const notification = document.createElement('div');
    notification.className = `notification notification--${type}`;
    
    const colors = {
        success: 'var(--color-success)',
        error: 'var(--color-error)',
        info: 'var(--color-primary)'
    };
    
    const icons = {
        success: 'check-circle',
        error: 'exclamation-circle',
        info: 'info-circle'
    };
    
    notification.style.cssText = `
        position: fixed;
        top: 80px;
        right: 20px;
        z-index: 2000;
        background: var(--color-surface);
        border: 1px solid var(--color-border);
        border-left: 4px solid ${colors[type]};
        padding: 16px 20px;
        border-radius: 8px;
        box-shadow: var(--shadow-lg);
        max-width: 350px;
        opacity: 0;
        transform: translateX(100%);
        transition: all 0.3s ease;
        backdrop-filter: blur(10px);
    `;
    
    notification.innerHTML = `
        <div style="display: flex; align-items: flex-start; gap: 12px;">
            <i class="fas fa-${icons[type]}" style="color: ${colors[type]}; margin-top: 2px; flex-shrink: 0;"></i>
            <span style="color: var(--color-text); line-height: 1.4;">${message}</span>
        </div>
    `;
    
    document.body.appendChild(notification);
    
    // Animation d'entrée
    setTimeout(() => {
        notification.style.opacity = '1';
        notification.style.transform = 'translateX(0)';
    }, 100);
    
    // Animation de sortie
    setTimeout(() => {
        notification.style.opacity = '0';
        notification.style.transform = 'translateX(100%)';
        
        setTimeout(() => {
            if (notification.parentNode) {
                notification.parentNode.removeChild(notification);
            }
        }, 300);
    }, 4000);
}

// Fonction utilitaire de throttle
function throttle(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// Gestion des interactions avec les cartes d'intérêt
document.addEventListener('DOMContentLoaded', function() {
    const interetCards = document.querySelectorAll('.interet-card');
    
    interetCards.forEach((card, index) => {
        card.addEventListener('click', function() {
            // Animation de clic
            this.style.transform = 'scale(0.95)';
            setTimeout(() => {
                this.style.transform = '';
            }, 150);
            
            const category = this.getAttribute('data-category');
            const details = this.querySelector('p').textContent;
            showNotification(`${category}: ${details}`, 'info');
        });
        
        // Animation d'apparition décalée
        setTimeout(() => {
            card.style.opacity = '1';
            card.style.transform = 'translateY(0)';
        }, index * 100);
    });
});

// Animation des liens sociaux
document.addEventListener('DOMContentLoaded', function() {
    const socialLinks = document.querySelectorAll('.social-link');
    
    socialLinks.forEach((link, index) => {
        // Animation d'apparition décalée
        setTimeout(() => {
            link.style.opacity = '0';
            link.style.transform = 'scale(0)';
            link.style.transition = 'all 0.5s ease-out';
            
            setTimeout(() => {
                link.style.opacity = '1';
                link.style.transform = 'scale(1)';
            }, 50);
        }, index * 100);
        
        // Gestion du clic
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const platform = this.querySelector('i').classList.contains('fa-linkedin') ? 'LinkedIn' : 
                           this.querySelector('i').classList.contains('fa-github') ? 'GitHub' : 'Twitter';
            showNotification(`Redirection vers ${platform} simulée`, 'info');
        });
    });
});

// Gestion du parallaxe subtil pour l'arrière-plan
window.addEventListener('scroll', throttle(function() {
    const scrolled = window.pageYOffset;
    const parallaxElements = document.querySelectorAll('.particles-bg');
    
    parallaxElements.forEach(element => {
        const speed = 0.1;
        element.style.transform = `translateY(${scrolled * speed}px)`;
    });
}, 10));

// Animation des éléments au hover
document.addEventListener('DOMContentLoaded', function() {
    // Animation des cartes d'expérience
    const experienceCards = document.querySelectorAll('.experience-card');
    experienceCards.forEach(card => {
        card.addEventListener('mouseenter', function() {
            this.style.transform = 'translateY(-5px) scale(1.02)';
        });
        
        card.addEventListener('mouseleave', function() {
            this.style.transform = 'translateY(0) scale(1)';
        });
    });
    
    // Animation des badges de formation
    const formationBadges = document.querySelectorAll('.formation-badge');
    formationBadges.forEach(badge => {
        badge.addEventListener('mouseenter', function() {
            this.style.transform = 'rotate(360deg) scale(1.1)';
        });
        
        badge.addEventListener('mouseleave', function() {
            this.style.transform = 'rotate(0deg) scale(1)';
        });
    });
});

// Performance: Optimisation du rendu
document.addEventListener('DOMContentLoaded', function() {
    // Marquer le chargement comme terminé
    document.body.classList.add('loaded');
    
    // Initialisation des sections visibles
    setTimeout(() => {
        const sections = document.querySelectorAll('.section');
        const firstSection = sections[0];
        if (firstSection) {
            firstSection.classList.add('visible');
        }
    }, 100);
});

// Log de démarrage
console.log('🚀 CV Interactif de Mathilde PAISLEY - Toutes les fonctionnalités chargées !');
console.log('✅ Navigation latérale opérationnelle');
console.log('✅ Toggle de thème clair/sombre fonctionnel');
console.log('✅ Animations des compétences activées');
console.log('✅ Formulaire de contact configuré');
console.log('✅ Téléchargement PDF simulé');
console.log('✅ Responsive design actif');