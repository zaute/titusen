# 10 000 – strategisimulator

En statisk nettside som sammenligner stoppstrategier i terningspillet 10 000.
For hvert antall gjenværende terninger kan hver spiller velge å alltid stoppe,
alltid kaste videre eller stoppe ved en bestemt poenggrense. Før spilleren har
kommet inn, må spilleren oppnå minst 1000 poeng i turen før det er mulig å stoppe.
Simuleringen viser hvor ofte hver spiller vinner, og hvor ofte det blir uavgjort.

Spillerne beholder alltid den kombinasjonen som gir flest poeng i kastet;
ved lik poengsum beholdes flest terninger. Strategiene gjelder derfor bare
beslutningen om å stoppe eller fortsette, ikke hvilke terninger som beholdes.
Resultatene er tilfeldige estimater og sier noe om de to valgte strategiene,
ikke nødvendigvis om hvilken strategi som er best mot alle motstandere.
Poengreglene og avslutningen er beskrevet på nettsiden.
En kamp avbrytes med en feilmelding etter 100 000 runder; svært høye
stoppgrenser kan gjøre det vanskelig å avslutte kampen.

## Kjør lokalt

Server mappen med en lokal HTTP-server, for eksempel:

```powershell
python -m http.server 8000
```

Åpne `http://localhost:8000`. Nettleseren må ha støtte for JavaScript-moduler.

## GitHub Pages

Last opp filene til en gren på GitHub. Under repositoryets **Settings → Pages**
velger du **Deploy from a branch**, ønsket gren og `/ (root)`, og lagrer.
Siden krever ingen byggesteg, avhengigheter eller serverkode.

## Tester

Kjør testene med Node.js:

```powershell
node --test tests\game.test.mjs
```
