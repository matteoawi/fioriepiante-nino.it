# TikTok 1.3.7

Pulsante al profilo nella hero e nei menu desktop/mobile. Il caricamento dei video parte dopo i contenuti principali, prima dello scroll alla sezione, con skeleton e pulsante per riprovare. Con risparmio dati o rete 2G il caricamento richiede il pulsante esplicito. Le scelte dei cookie nell'embed rimangono gestite da TikTok.

Il controller in `assets/tiktok.js` coincide con quello della release Shopify 1.5.16. Conservati foto, indirizzi e collegamenti delle sedi integrati nella precedente 1.3.6.

Verifiche: report browser e prova dell'embed reale in questa directory; 320/390/768/1440 px, avvio senza scroll, skeleton, link profilo/video, retry, risparmio dati. Il report include anche il sito Shopify, che mantiene il proprio controllo del consenso marketing.

Pubblicazione GitHub Pages dalla radice di questo repository, dopo verifica del risultato integrato:

```powershell
git fetch origin main
git merge origin/main
node --check assets/tiktok.js
git push origin HEAD:main
```

Il sito pubblico deve riportare `site-version` 1.3.7 e caricare `assets/tiktok.js?v=1.3.7`. Controllare il risultato su https://fioriepiante-nino.it/ dopo il completamento di GitHub Pages.

## Pubblicazione verificata il 1 dicembre 2026

Commit `51f571523b708f9db8b0d6a32e3a727ad7947e55`, integrato su `main` senza force push dopo fetch/merge. [GitHub Pages](https://github.com/matteoawi/fioriepiante-nino.it/actions/runs/46761423916) completato con successo. Verifica pubblica HTTP 200: versione 1.3.7, controller aggiornato e logica di caricamento anticipato, iframe pronto e retry presenti. Account GitHub distinto da quello del monorepo Shopify.
