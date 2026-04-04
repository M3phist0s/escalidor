<div align="center">
  <h1>⚔️ ESCALIDOR</h1>
  <p><strong>Rise. Achieve. Legend.</strong></p>
</div>

---

## À propos

**Escalidor** est un **fork personnel d'[Excalidraw](https://github.com/excalidraw/excalidraw)** — l'excellent outil open source de whiteboard collaboratif au style dessiné à la main.

Ce projet n'a pas vocation à remplacer Excalidraw. Il s'agit d'une **démonstration pédagogique** : l'idée est de montrer **comment prendre un projet open source existant sur GitHub, le modifier pour l'adapter à ses propres besoins, puis le réexporter et le partager avec la communauté**.

L'objectif est de rendre visible et accessible tout le processus :
- Forker un dépôt GitHub
- Comprendre une codebase qu'on n'a pas écrite
- Y apporter des modifications cohérentes (rebranding, nouvelles fonctionnalités, corrections)
- Re-publier le résultat proprement pour que d'autres puissent en bénéficier

## 🎓 Hacking Reality

Ce fork fait partie de **[Hacking Reality](https://youtube.com/@hackingreality)**, ma chaîne éducative où je partage des connaissances sur l'**Intelligence Artificielle**, le code, et plus largement sur la façon dont on peut utiliser la technologie pour construire et apprendre.

👉 **[youtube.com/@hackingreality](https://youtube.com/@hackingreality)**

Escalidor sert d'exemple concret et reproductible pour illustrer une compétence clé à l'ère de l'IA : **savoir lire, modifier et réutiliser le code des autres** — un savoir-faire d'autant plus accessible aujourd'hui grâce aux assistants IA.

## ✨ Ce qui change par rapport à Excalidraw

Ce fork introduit plusieurs modifications visibles et fonctionnelles :

### Rebranding complet
- Nouveau nom, logo (bouclier/épée), favicons et palette de couleurs (or/bleu nuit/bronze/crème)
- Tagline **« Rise. Achieve. Legend. »**
- Meta tags, écran d'accueil et PWA manifest adaptés

### Persistance locale enrichie
- Serveur de stockage local (API Express) qui sauvegarde les dessins sur le disque dans le dossier de votre choix (par défaut `~/Dropbox/Excalidraw`)
- **Barre latérale dédiée** pour organiser vos dessins en **dossiers** (création, renommage, drag & drop entre dossiers)
- **Panneau de réglages** avec navigateur de dossiers intégré pour choisir le chemin de stockage
- Chaque dessin est sauvegardé comme fichier `.excalidraw` individuel avec métadonnées dans `meta.json`

### Ergonomie
- **Frame tool** accessible directement depuis la toolbar principale (plus besoin de passer par le menu 3-points)
- Correctifs de bugs liés à la désérialisation de l'`appState`

## 🚀 Lancer le projet en local

```bash
# Cloner le repo
git clone https://github.com/<votre-user>/escalidor.git
cd escalidor

# Installer les dépendances
yarn install

# Lancer frontend + backend ensemble
yarn dev
```

- Frontend (Vite) : http://localhost:3001
- API de stockage : http://localhost:3002

Pour changer le dossier de stockage, cliquer sur l'icône ⚙ dans la barre latérale des dessins.

## 🙏 Crédits

Tout le crédit du produit original revient à l'équipe **[Excalidraw](https://github.com/excalidraw/excalidraw)** et à ses contributeurs. Escalidor ne fait que **s'appuyer sur leur travail** pour illustrer un principe pédagogique.

Si vous cherchez la version officielle, stable et collaborative : rendez-vous sur **[excalidraw.com](https://excalidraw.com)** ou sur leur [dépôt GitHub](https://github.com/excalidraw/excalidraw).

## 📄 Licence

Ce fork reste sous **licence MIT**, comme le projet original Excalidraw.
