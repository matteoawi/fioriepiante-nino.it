// Also shipped as assets/tiktok.js on fioriepiante-nino.it.
(() => {
  if (customElements.get('fiori-tiktok')) return;
  customElements.define('fiori-tiktok', class extends HTMLElement {
    connectedCallback() {
      this.feed = this.querySelector('.fiori-tiktok__feed');
      this.mount = this.querySelector('.fiori-tiktok__embed');
      this.status = this.querySelector('.fiori-tiktok__status');
      this.retry = this.querySelector('.fiori-tiktok__retry');
      if (!this.mount || !this.retry) return;
      this.retry.addEventListener('click', this.onRetry);
      document.addEventListener('visitorConsentCollected', this.sync);
      this.sync();
      if (this.dataset.consent === 'shopify' && !window.Shopify?.customerPrivacy) {
        window.Shopify?.loadFeatures?.([{ name: 'consent-tracking-api', version: '0.2' }], this.sync);
      }
    }

    disconnectedCallback() {
      this.retry?.removeEventListener('click', this.onRetry);
      document.removeEventListener('visitorConsentCollected', this.sync);
      this.reset();
    }

    allowed() {
      return this.dataset.consent !== 'shopify' || window.Shopify?.customerPrivacy?.marketingAllowed?.() === true;
    }

    sync = () => {
      if (!this.isConnected || !this.mount) return;
      if (!this.allowed()) {
        this.reset();
        this.dataset.embedState = 'blocked';
        this.status.textContent = 'Per vedere i video qui, consenti i cookie di marketing.';
        this.retry.hidden = true;
        return;
      }
      if (this.dataset.embedState && this.dataset.embedState !== 'blocked') return;
      const connection = navigator.connection;
      if (connection?.saveData || /(^|-)2g$/.test(connection?.effectiveType || '')) {
        this.dataset.embedState = 'waiting';
        this.status.textContent = '';
        this.retry.textContent = 'Carica i video';
        this.retry.hidden = false;
        return;
      }
      this.dataset.embedState = 'queued';
      this.feed.setAttribute('aria-busy', 'true');
      this.retry.hidden = true;
      if ('IntersectionObserver' in window) {
        this.proximity = new IntersectionObserver(entries => {
          if (entries.some(entry => entry.isIntersecting)) this.loadEmbed();
        }, { rootMargin: '1000px 0px' });
        this.proximity.observe(this);
      }
      // Start after the main page loads, even if the visitor has not scrolled here.
      if (document.readyState === 'complete') this.onPageLoad();
      else window.addEventListener('load', this.onPageLoad, { once: true });
    };

    onPageLoad = () => {
      this.delay = setTimeout(() => {
        if ('requestIdleCallback' in window) this.idle = requestIdleCallback(() => this.loadEmbed(), { timeout: 1500 });
        else this.loadEmbed();
      }, 250);
    };

    onRetry = () => {
      this.reset();
      this.loadEmbed();
    };

    cancelQueue() {
      this.proximity?.disconnect();
      window.removeEventListener('load', this.onPageLoad);
      clearTimeout(this.delay);
      if (this.idle !== undefined) window.cancelIdleCallback?.(this.idle);
      this.idle = undefined;
    }

    loadEmbed() {
      if (!this.isConnected || !this.allowed() || this.embed) return;
      this.cancelQueue();
      this.dataset.embedState = 'loading';
      this.status.textContent = 'Caricamento dei video…';
      this.retry.hidden = true;
      this.feed.setAttribute('aria-busy', 'true');
      const embed = document.createElement('script');
      this.embed = embed;
      const unavailable = () => {
        if (this.embed !== embed) return;
        this.reset();
        this.dataset.embedState = 'unavailable';
        this.status.textContent = 'I video non rispondono. Puoi riprovare o aprire il profilo TikTok.';
        this.retry.textContent = 'Riprova i video';
        this.retry.hidden = false;
      };
      this.unavailable = unavailable;
      this.frameObserver = new MutationObserver(() => {
        const frame = this.mount.querySelector('iframe');
        if (!frame) return;
        if (this.frame === frame) { this.checkReady(); return; }
        this.frame = frame;
        frame.title = 'Profilo e video TikTok di Fiori e Piante di Nino';
        this.onFrameLoad = () => {
          if (this.embed !== embed) return;
          this.frameLoaded = true;
          this.checkReady();
        };
        frame.addEventListener('load', this.onFrameLoad);
        frame.addEventListener('error', unavailable);
        if ('ResizeObserver' in window) {
          this.sizeObserver = new ResizeObserver(() => this.checkReady());
          this.sizeObserver.observe(frame);
        }
      });
      this.frameObserver.observe(this.mount, { childList: true, subtree: true, attributes: true, attributeFilter: ['style', 'height'] });
      this.timeout = setTimeout(unavailable, 15000);
      embed.src = 'https://www.tiktok.com/embed.js';
      embed.async = true;
      embed.addEventListener('error', unavailable, { once: true });
      this.mount.append(this.querySelector('template').content.cloneNode(true), embed);
    }

    checkReady() {
      if (!this.frameLoaded || this.frame?.getBoundingClientRect().height < 240) return;
      clearTimeout(this.timeout);
      this.frameObserver?.disconnect();
      this.sizeObserver?.disconnect();
      this.feed.removeAttribute('aria-busy');
      this.dataset.embedState = 'ready';
      this.status.textContent = '';
    }

    reset() {
      this.cancelQueue();
      clearTimeout(this.timeout);
      this.frameObserver?.disconnect();
      this.sizeObserver?.disconnect();
      this.frame?.removeEventListener('load', this.onFrameLoad);
      this.frame?.removeEventListener('error', this.unavailable);
      this.embed?.removeEventListener('error', this.unavailable);
      this.mount?.replaceChildren();
      this.feed?.removeAttribute('aria-busy');
      this.frame = this.embed = null;
      this.frameLoaded = false;
      delete this.dataset.embedState;
    }
  });
})();
