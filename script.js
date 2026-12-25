(() => {
  const header = document.querySelector('[data-header]');
  const menuButton = document.querySelector('.menu-toggle');
  const mobileMenu = document.getElementById('mobile-menu');
  const hero = document.querySelector('.hero');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let scrollFrame = null;

  const closeMenu = (returnFocus = false) => {
    if (!header || !menuButton || !mobileMenu) return;
    header.classList.remove('is-menu-open');
    document.body.classList.remove('menu-open');
    menuButton.setAttribute('aria-expanded', 'false');
    menuButton.setAttribute('aria-label', 'Открыть меню');
    mobileMenu.setAttribute('aria-hidden', 'true');
    if (returnFocus) menuButton.focus();
  };

  const openMenu = () => {
    if (!header || !menuButton || !mobileMenu) return;
    header.classList.add('is-menu-open');
    document.body.classList.add('menu-open');
    menuButton.setAttribute('aria-expanded', 'true');
    menuButton.setAttribute('aria-label', 'Закрыть меню');
    mobileMenu.setAttribute('aria-hidden', 'false');
  };

  menuButton?.addEventListener('click', () => {
    const isOpen = menuButton.getAttribute('aria-expanded') === 'true';
    isOpen ? closeMenu() : openMenu();
  });

  mobileMenu?.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => closeMenu());
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && menuButton?.getAttribute('aria-expanded') === 'true') {
      closeMenu(true);
    }
  });

  window.addEventListener('resize', () => {
    if (window.innerWidth > 1024) closeMenu();
  });

  const updateOnScroll = () => {
    const scrollY = window.scrollY;
    header?.classList.toggle('is-scrolled', scrollY > 24);

    if (hero && !reducedMotion.matches && scrollY <= window.innerHeight * 1.2) {
      const shift = Math.min(scrollY * 0.08, 58);
      hero.style.setProperty('--hero-shift', `${-shift}px`);
    }
    scrollFrame = null;
  };

  window.addEventListener('scroll', () => {
    if (scrollFrame === null) scrollFrame = window.requestAnimationFrame(updateOnScroll);
  }, { passive: true });
  updateOnScroll();

  const programItems = [...document.querySelectorAll('.program-item')];
  const preview = document.querySelector('.program-preview');
  const previewIndex = document.querySelector('[data-preview-index]');
  const previewTitle = document.querySelector('[data-preview-title]');
  const previewDescription = document.querySelector('[data-preview-description]');
  const previewImage = document.querySelector('[data-preview-image]');
  const previewVideoOpen = document.querySelector('[data-preview-video-open]');
  const liveVideoModal = document.getElementById('live-video-modal');
  const liveBandVideo = document.getElementById('live-band-video');
  const liveVideoClose = document.querySelector('[data-live-video-close]');
  const previewImages = {
    '01': 'sax-vertical.jpg',
    '02': 'solo-vertical.jpg',
    '03': 'stage-dance-vertical.jpg',
    '04': 'stage-solo-horizontal.jpg',
    '05': 'stage-dance-horizontal.jpg',
  };
  Object.values(previewImages).forEach((src) => {
    const image = new Image();
    image.src = src;
  });
  let previewTimer;

  const selectProgram = (selectedItem) => {
    if (!preview || selectedItem.classList.contains('is-active')) return;

    window.clearTimeout(previewTimer);
    programItems.forEach((item) => item.classList.toggle('is-active', item === selectedItem));
    preview.classList.add('is-changing');
    if (previewVideoOpen) previewVideoOpen.hidden = true;

    previewTimer = window.setTimeout(() => {
      if (previewIndex) previewIndex.textContent = selectedItem.dataset.index || '';
      if (previewTitle) previewTitle.textContent = selectedItem.dataset.title || '';
      if (previewDescription) previewDescription.textContent = selectedItem.dataset.description || '';
      if (previewImage) {
        previewImage.src = previewImages[selectedItem.dataset.index] || previewImages['01'];
        previewImage.alt = selectedItem.dataset.title || 'Фото выбранной программы';
      }
      if (previewVideoOpen) previewVideoOpen.hidden = selectedItem.dataset.index !== '02';
      preview.classList.remove('is-changing');
    }, 200);
  };

  programItems.forEach((item) => {
    item.addEventListener('mouseenter', () => selectProgram(item));
    item.addEventListener('focus', () => selectProgram(item));
  });

  const closeLiveVideo = () => {
    if (!liveVideoModal?.open) return;
    liveBandVideo?.pause();
    document.body.classList.remove('live-video-open');
    liveVideoModal.close();
  };

  previewVideoOpen?.addEventListener('click', () => {
    if (!liveVideoModal || liveVideoModal.open) return;
    liveBandVideo?.pause();
    liveVideoModal.showModal();
    document.body.classList.add('live-video-open');
  });
  liveVideoClose?.addEventListener('click', closeLiveVideo);
  liveVideoModal?.addEventListener('click', (event) => {
    if (event.target === liveVideoModal) closeLiveVideo();
  });
  liveVideoModal?.addEventListener('close', () => {
    liveBandVideo?.pause();
    document.body.classList.remove('live-video-open');
    previewVideoOpen?.focus({ preventScroll: true });
  });

  document.querySelectorAll('[data-video-widget]').forEach((videoCard) => {
    const videoPreview = videoCard.querySelector('[data-program-video-toggle]');
    const videoBox = videoCard.querySelector('[data-program-video]');
    const videoPlayer = videoCard.querySelector('[data-program-video-player]');
    const videoClose = videoCard.querySelector('[data-close-media]');
    if (!videoPreview || !videoBox || !videoPlayer) return;
    let autoCloseTimer = null;
    const clearAutoClose = () => {
      window.clearTimeout(autoCloseTimer);
      autoCloseTimer = null;
    };
    const setVideoOpen = (open) => {
      videoBox.classList.toggle('is-open', open);
      videoCard.classList.toggle('is-video-open', open);
      videoPreview.setAttribute('aria-expanded', String(open));
      videoPreview.setAttribute('aria-label', open ? 'Закрыть видео' : 'Открыть видео');
      if (open) {
        videoPlayer.play?.().catch(() => {});
      } else {
        clearAutoClose();
        videoPlayer.pause();
      }
    };
    const closeVideoAnimated = () => {
      if (!videoBox.classList.contains('is-open') || videoBox.classList.contains('is-closing')) return;
      clearAutoClose();
      videoClose?.classList.add('is-closing');
      videoBox.classList.add('is-closing');
      videoCard.classList.add('is-closing');
      window.setTimeout(() => {
        videoClose?.classList.remove('is-closing');
        videoBox.classList.remove('is-closing');
        videoCard.classList.remove('is-closing');
        setVideoOpen(false);
      }, 520);
    };
    videoPreview.addEventListener('click', (event) => {
      event.preventDefault();
      event.stopPropagation();
      setVideoOpen(!videoBox.classList.contains('is-open'));
    });
    videoPreview.addEventListener('keydown', (event) => {
      if (event.key !== 'Enter' && event.key !== ' ') return;
      event.preventDefault();
      event.stopPropagation();
      setVideoOpen(!videoBox.classList.contains('is-open'));
    });
    videoClose?.addEventListener('click', (event) => {
      event.preventDefault();
      event.stopPropagation();
      closeVideoAnimated();
    });
    videoBox.addEventListener('click', (event) => {
      event.preventDefault();
      event.stopPropagation();
    });
    document.addEventListener('click', (event) => {
      if (!videoBox.classList.contains('is-open') || videoBox.classList.contains('is-closing')) return;
      if (videoBox.contains(event.target)) return;
      closeVideoAnimated();
    });
    if ('IntersectionObserver' in window) {
      const videoObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (!videoBox.classList.contains('is-open')) return;
          if (entry.isIntersecting) {
            clearAutoClose();
          } else if (!autoCloseTimer) {
            autoCloseTimer = window.setTimeout(() => {
              autoCloseTimer = null;
              closeVideoAnimated();
            }, 2000);
          }
        });
      }, { threshold: 0 });
      videoObserver.observe(videoBox);
    }
  });

  const heroFrame = document.querySelector('.hero-frame');
  const heroExpand = document.querySelector('.hero-expand');
  const hoverCapable = window.matchMedia('(hover: hover)');

  const photoPortal = document.getElementById('photo-portal');
  const portalFigure = photoPortal?.querySelector('.photo-portal-figure');
  const portalImage = photoPortal?.querySelector('.photo-portal-image');
  const portalLens = photoPortal?.querySelector('.photo-portal-lens');
  const portalBackdrop = photoPortal?.querySelector('.photo-portal-backdrop');
  const portalHatch = photoPortal?.querySelector('.photo-portal-hatch');
  const portalHint = photoPortal?.querySelector('.photo-portal-caption > span');
  const atmosphereMedia = [...document.querySelectorAll('.atmosphere-media')];
  let activePortalSource = null;
  let activePortalTrigger = null;
  let portalAnimation = null;
  let portalBackdropAnimation = null;
  let portalIsClosing = false;
  let portalIsReady = false;

  const finishPhotoPortalClose = () => {
    if (!photoPortal) return;
    photoPortal.close();
    document.body.classList.remove('photo-portal-open');
    activePortalSource?.classList.remove('is-portal-source');
    activePortalTrigger?.setAttribute('aria-expanded', 'false');
    activePortalSource = null;
    activePortalTrigger = null;
    portalIsClosing = false;
    portalIsReady = false;
    portalAnimation?.cancel();
    portalBackdropAnimation?.cancel();
  };

  const closePhotoPortal = () => {
    if (!photoPortal?.open || portalIsClosing) return;
    portalIsClosing = true;
    portalIsReady = false;
    if (portalLens) portalLens.style.opacity = '0';

    if (!portalAnimation || reducedMotion.matches) {
      finishPhotoPortalClose();
      return;
    }

    portalAnimation.onfinish = finishPhotoPortalClose;
    portalAnimation.reverse();
    portalAnimation.playbackRate = -2.2;
    if (portalBackdropAnimation) portalBackdropAnimation.reverse();
  };

  const openPhotoPortal = (source, trigger = source) => {
    if (!photoPortal || !portalFigure || !portalImage || photoPortal.open || portalIsClosing) return;
    const sourceImage = source.querySelector('img');
    if (!sourceImage) return;

    activePortalSource = source;
    activePortalTrigger = trigger;
    const sourceRect = source.getBoundingClientRect();
    const ratio = sourceImage.naturalWidth > 0 && sourceImage.naturalHeight > 0
      ? sourceImage.naturalWidth / sourceImage.naturalHeight
      : 4 / 5;
    const isSmallScreen = window.innerWidth <= 760;
    const maxWidth = window.innerWidth * (isSmallScreen ? 0.9 : 0.76);
    const maxHeight = window.innerHeight * (isSmallScreen ? 0.72 : 0.79);
    let width = maxWidth;
    let height = width / ratio;
    if (height > maxHeight) {
      height = maxHeight;
      width = height * ratio;
    }
    const left = (window.innerWidth - width) / 2;
    const top = (window.innerHeight - height) / 2;
    const sourceUrl = sourceImage.currentSrc || sourceImage.src;

    Object.assign(portalFigure.style, {
      width: `${width}px`,
      height: `${height}px`,
      left: `${left}px`,
      top: `${top}px`,
    });
    if (portalHatch) {
      Object.assign(portalHatch.style, {
        width: `${sourceRect.width}px`,
        height: `${sourceRect.height}px`,
        left: `${sourceRect.left}px`,
        top: `${sourceRect.top}px`,
      });
    }
    portalImage.src = sourceUrl;
    portalImage.alt = sourceImage.alt;
    if (portalLens) portalLens.style.backgroundImage = `url("${sourceUrl}")`;
    if (portalHint) portalHint.textContent = hoverCapable.matches
      ? 'Двигайте мышью, чтобы рассмотреть детали'
      : 'Проведите пальцем по фото, чтобы рассмотреть детали';

    source.classList.add('is-portal-source');
    trigger.setAttribute('aria-expanded', 'true');
    document.body.classList.add('photo-portal-open');
    portalIsClosing = false;
    portalIsReady = false;
    if (portalLens) portalLens.style.opacity = '0';
    photoPortal.showModal();

    const translateX = sourceRect.right - (left + width);
    const translateY = sourceRect.bottom - (top + height);
    const scaleX = sourceRect.width / width;
    const scaleY = sourceRect.height / height;
    const duration = reducedMotion.matches ? 1 : 6200;
    const hatchTransform = (progress, rotateY = 0, rotateX = 0) => {
      const x = translateX * (1 - progress);
      const y = translateY * (1 - progress);
      const currentScaleX = scaleX + (1 - scaleX) * progress;
      const currentScaleY = scaleY + (1 - scaleY) * progress;
      return `perspective(1400px) translate(${x}px, ${y}px) scale(${currentScaleX}, ${currentScaleY}) rotateY(${rotateY}deg) rotateX(${rotateX}deg)`;
    };

    portalAnimation?.cancel();
    portalBackdropAnimation?.cancel();
    portalAnimation = portalFigure.animate([
      {
        offset: 0,
        transform: hatchTransform(0, -86, 10),
        opacity: 0,
        clipPath: 'inset(88% 0 0 86% round 8%)',
        filter: 'brightness(.25) blur(6px)',
      },
      {
        offset: .08,
        transform: hatchTransform(0, -70, 7),
        opacity: .72,
        clipPath: 'inset(58% 0 0 65% round 5%)',
        filter: 'brightness(.55) blur(3px)',
      },
      {
        offset: .2,
        transform: hatchTransform(0, -38, 3),
        opacity: 1,
        clipPath: 'inset(15% 0 0 48% round 2%)',
        filter: 'brightness(.85) blur(1px)',
      },
      {
        offset: .34,
        transform: hatchTransform(0, -10, 0),
        opacity: 1,
        clipPath: 'inset(0 0 0 8% round 0)',
        filter: 'brightness(1) blur(0)',
      },
      {
        offset: .44,
        transform: hatchTransform(0),
        opacity: 1,
        clipPath: 'inset(0 round 0)',
        filter: 'brightness(1) blur(0)',
      },
      {
        offset: .58,
        transform: hatchTransform(.22, 7, -3),
        opacity: 1,
        clipPath: 'inset(0 round 0)',
        filter: 'brightness(1.04) blur(0)',
      },
      {
        offset: .72,
        transform: hatchTransform(.5, -4, 2),
        opacity: 1,
        clipPath: 'inset(0 round 0)',
        filter: 'brightness(1.02) blur(0)',
      },
      {
        offset: .86,
        transform: hatchTransform(.78, 2, -1),
        opacity: 1,
        clipPath: 'inset(0 round 0)',
        filter: 'brightness(1) blur(0)',
      },
      {
        offset: .96,
        transform: hatchTransform(.96),
        opacity: 1,
        clipPath: 'inset(0 round 0)',
        filter: 'brightness(1) blur(0)',
      },
      {
        offset: 1,
        transform: hatchTransform(1),
        opacity: 1,
        clipPath: 'inset(0 round 0)',
        filter: 'brightness(1) blur(0)',
      },
    ], {
      duration,
      easing: 'cubic-bezier(.45, 0, .2, 1)',
      fill: 'forwards',
    });
    portalAnimation.onfinish = () => {
      if (!portalIsClosing) portalIsReady = true;
    };
    if (portalBackdrop) {
      portalBackdropAnimation = portalBackdrop.animate(
        [{ opacity: 0 }, { opacity: 1 }],
        { duration: reducedMotion.matches ? 1 : 2200, fill: 'forwards' },
      );
    }
  };

  atmosphereMedia.forEach((media) => {
    media.addEventListener('click', () => {
      if (!photoPortal?.open) openPhotoPortal(media);
    });
  });
  heroExpand?.addEventListener('click', () => {
    if (heroFrame && !photoPortal?.open) openPhotoPortal(heroFrame, heroExpand);
  });

  photoPortal?.addEventListener('click', closePhotoPortal);
  photoPortal?.addEventListener('cancel', (event) => {
    event.preventDefault();
    closePhotoPortal();
  });
  photoPortal?.addEventListener('pointermove', (event) => {
    if (!portalIsReady || portalIsClosing || !portalFigure || !portalLens) return;
    const rect = portalFigure.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    if (x < 0 || y < 0 || x > rect.width || y > rect.height) {
      portalLens.style.opacity = '0';
      return;
    }

    const diameter = window.innerWidth <= 760
      ? Math.max(190, Math.min(270, window.innerWidth * 0.58))
      : Math.max(240, Math.min(360, window.innerWidth * 0.25));
    const zoom = 2.25;
    portalLens.style.width = `${diameter}px`;
    portalLens.style.height = `${diameter}px`;
    portalLens.style.left = `${x}px`;
    portalLens.style.top = `${y}px`;
    portalLens.style.backgroundSize = `${rect.width * zoom}px ${rect.height * zoom}px`;
    portalLens.style.backgroundPosition = `${diameter / 2 - x * zoom}px ${diameter / 2 - y * zoom}px`;
    portalLens.style.opacity = '1';
  });
  photoPortal?.addEventListener('pointerleave', () => {
    if (portalLens) portalLens.style.opacity = '0';
  });

  const rotationRoot = document.querySelector('[data-photo-rotation]');
  if (rotationRoot) {
    const rotationFrame = rotationRoot.querySelector('.rotation-frame');
    const currentImage = rotationRoot.querySelector('[data-rotation-current]');
    const nextImage = rotationRoot.querySelector('[data-rotation-next]');
    const rotationCounter = rotationRoot.querySelector('[data-rotation-counter]');
    const photos = [
      { src: 'stage-solo-horizontal.jpg', alt: 'Сольное выступление на сцене' },
      { src: 'stage-dance-vertical.jpg', alt: 'Танец и энергия живого выступления' },
      { src: 'sax-vertical.jpg', alt: 'Живой саксофон' },
      { src: 'solo-vertical.jpg', alt: 'Сольный артист на сцене' },
      { src: 'stage-solo-vertical.jpg', alt: 'Артист в сценическом свете' },
      { src: 'stage-dance-horizontal.jpg', alt: 'Панорама живого шоу' },
      { src: 'sax-soft.png', alt: 'Детали игры саксофониста' },
    ];
    photos.forEach((photo) => {
      const image = new Image();
      image.src = photo.src;
    });

    let photoIndex = 0;
    let rotationTimer = null;
    let rotationIsVisible = false;
    let rotationIsSwitching = false;

    const scheduleRotation = () => {
      window.clearTimeout(rotationTimer);
      if (!rotationIsVisible || document.hidden || reducedMotion.matches) return;
      rotationTimer = window.setTimeout(switchRotationPhoto, 2800 + Math.random() * 1800);
    };

    const switchRotationPhoto = () => {
      if (rotationIsSwitching || document.hidden) return;
      rotationIsSwitching = true;
      let nextIndex = photoIndex;
      while (nextIndex === photoIndex) nextIndex = Math.floor(Math.random() * photos.length);

      nextImage.src = photos[nextIndex].src;
      rotationFrame.classList.add('is-switching');
      window.setTimeout(() => {
        currentImage.src = photos[nextIndex].src;
        currentImage.alt = photos[nextIndex].alt;
        photoIndex = nextIndex;
        rotationCounter.textContent = `${String(photoIndex + 1).padStart(2, '0')} / ${String(photos.length).padStart(2, '0')}`;
        rotationFrame.classList.add('no-transition');
        rotationFrame.classList.remove('is-switching');
        void rotationFrame.offsetWidth;
        rotationFrame.classList.remove('no-transition');
        rotationIsSwitching = false;
        scheduleRotation();
      }, reducedMotion.matches ? 0 : 1300);
    };

    const rotationObserver = new IntersectionObserver((entries) => {
      rotationIsVisible = entries[0]?.isIntersecting || false;
      if (rotationIsVisible) scheduleRotation();
      else window.clearTimeout(rotationTimer);
    }, { threshold: .2 });
    rotationObserver.observe(rotationRoot);
    document.addEventListener('visibilitychange', scheduleRotation);
  }

  const olgaPortrait = document.querySelector('[data-olga-reveal]');
  if (olgaPortrait) {
    if (reducedMotion.matches) {
      olgaPortrait.classList.add('is-visible');
    } else {
      const olgaObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        });
      }, { threshold: .18, rootMargin: '0px 0px -8% 0px' });
      olgaObserver.observe(olgaPortrait);
    }
  }

  document.querySelectorAll('.calc-options').forEach((group, groupIndex) => {
    const options = [...group.querySelectorAll('button')];
    options.forEach((option) => {
      option.setAttribute('aria-pressed', 'false');
      option.addEventListener('click', () => {
        const willSelect = option.getAttribute('aria-pressed') !== 'true';

        if (groupIndex === 0) {
          options.forEach((item) => {
            item.classList.remove('is-selected');
            item.setAttribute('aria-pressed', 'false');
          });
        }

        option.classList.toggle('is-selected', willSelect);
        option.setAttribute('aria-pressed', String(willSelect));
      });
    });
  });
})();

document.querySelectorAll('.faq-question').forEach((btn) => {
  btn.addEventListener('click', () => {
    const item = btn.closest('.faq-item');
    const answer = item.querySelector('.faq-answer');
    const isOpen = item.classList.contains('open');

    document.querySelectorAll('.faq-item').forEach((otherItem) => {
      otherItem.classList.remove('open');
      otherItem.querySelector('.faq-question').setAttribute('aria-expanded', 'false');
      otherItem.querySelector('.faq-answer').style.maxHeight = null;
    });

    if (!isOpen) {
      item.classList.add('open');
      btn.setAttribute('aria-expanded', 'true');
      answer.style.maxHeight = answer.scrollHeight + 'px';
    }
  });
});