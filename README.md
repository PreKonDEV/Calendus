# Calendus

## Description
Calendus est une application web de gestion de calendrier intelligente qui permet aux utilisateurs de créer, gérer et optimiser leur emploi du temps. L'application offre des fonctionnalités avancées comme la génération automatique d'emplois du temps optimisés selon des règles personnalisables, la gestion d'événements et de tâches.

Ce projet a été développé dans le cadre du cours INM5151 - Projet d'analyse et de modélisation, sous la supervision du professeur [Serge Dogny] à l'Université du Québec à Montréal (UQAM).


## Auteur
Lemire Lohan
Potvin Alexis
Lambert Nathan
Delisle-Arnold Gwendal


## Fonctionnement

### Prérequis
Avant de pouvoir exécuter le projet, assurez-vous d'avoir installé :
- Node.js (v18 ou plus récent)
- npm (v8 ou plus récent)
- Un accès à une base de données PostgreSQL (pour le développement local)

### Installation
1. Clonez le dépôt :
   ```bash
   git clone [URL du dépôt]
   cd calendus-2025
   ```

2. Installez les dépendances :
   ```bash
   npm install
   ```

3. Configurez les variables d'environnement :
   - Créez un fichier `.env` à la racine du projet
   - Ajoutez les variables nécessaires

### Démarrage du serveur de développement
```bash
npm run dev
```
L'application sera accessible à l'adresse `http://localhost:3000`.

### Construction pour la production
```bash
npm run build
npm run start
```

## Tests
Le projet utilise Jest comme framework de test. Pour exécuter les tests :

```bash
# Exécuter tous les tests
npm run test

# Exécuter les tests en mode watch
npm run test:watch
```

Les tests couvrent les composants React, les API et les utilitaires du projet.

## Dépendances
Le projet utilise plusieurs bibliothèques et technologies :

- [Next.js](https://nextjs.org/) - Framework React pour le développement web
- [React](https://reactjs.org/) - Bibliothèque JavaScript pour construire des interfaces utilisateur
- [TypeScript](https://www.typescriptlang.org/) - Superset JavaScript typé
- [Prisma](https://www.prisma.io/) - ORM pour l'accès à la base de données
- [Clerk](https://clerk.dev/) - Authentification et gestion des utilisateurs
- [Tailwind CSS](https://tailwindcss.com/) - Framework CSS utilitaire
- [Shadcn/ui](https://ui.shadcn.com/) - Composants UI réutilisables
- [Lucide React](https://lucide.dev/) - Bibliothèque d'icônes
- [date-fns](https://date-fns.org/) - Bibliothèque de manipulation de dates
- [Jest](https://jestjs.io/) - Framework de test JavaScript

### Dépendances principales
```json
{
  "@clerk/nextjs": "^6.12.4",
  "@prisma/client": "^6.5.0",
  "@radix-ui/react-dialog": "^1.1.6",
  "next": "^15.2.4",
  "react": "^18.2.0",
  "react-dom": "^18.2.0",
  "tailwindcss": "^3.4.17",
  "typescript": "^5"
}
```

Vous pouvez consulter toutes les dépendances dans le fichier `package.json`.

## Références
- [Documentation Next.js](https://nextjs.org/docs)
- [Documentation Prisma](https://www.prisma.io/docs)
- [Documentation Clerk](https://clerk.dev/docs)
- [Documentation Tailwind CSS](https://tailwindcss.com/docs)
- [Documentation Shadcn/ui](https://ui.shadcn.com/docs)
- [Documentation Jest](https://jestjs.io/docs/getting-started)
