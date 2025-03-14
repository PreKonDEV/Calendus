# calendus-2025

## 📝 Description

Ce projet est une application web combinant un calendrier classique et un planificateur d’horaire intelligent. Contrairement aux calendriers traditionnels tels que Google Calendar, Outlook Calendar, etc.., Calendus ne se contente pas d’afficher des événements et des tâches, mais génère aussi automatiquement des horaires en fonction des contraintes de l’utilisateur développé dans le cadre du cours INM5151 à l'UQAM.

## ℹ️ Prérequis

- Node.js
- npm

Un fichier `.env` est nécessaire pour faire fonctionner le projet. Ce fichier doit être placé à la racine du projet et n'est pas fourni dans le dépôt pour des raisons de sécurité. Si vous voulez absolument lancé le projet, vous pouvez demander le fichier `.env` à l'un des auteurs.
Ce ficher doit contenir les variables suivantes (les valeurs format aaaaaaaaaaaaa et bbbbbbbbbbb sont des exemples) :

```env
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_aaaaaaaaaaaaaaaaaaa
CLERK_SECRET_KEY=sk_test_bbbbbbbbbbbbbbbbbb
CLERK_WEBHOOK_SECRET=your_webhook_secret_here

NEXT_PUBLIC_CLERK_SIGN_IN_FORCE_REDIRECT_URL=/calendar
NEXT_PUBLIC_CLERK_SIGN_UP_FORCE_REDIRECT_URL=/calendar
NEXT_PUBLIC_CLERK_SIGN_IN_FALLBACK_REDIRECT_URL=/calendar
NEXT_PUBLIC_CLERK_SIGN_UP_FALLBACK_REDIRECT_URL=/calendar
NEXT_PUBLIC_SIGN_OUT_REDIRECT_URL=/

DATABASE_URL=prisma+postgres://accelerate.prisma-data.net/?api_key=aaaaaaaaaaaaabbbbbbbbbbbbbbbbbbb
```

## 🚀 Fonctionnement



> **Note:** Assurez-vous d'avoir un fichier `.env` correctement configuré.

1. Clonez le dépôt :

   ```sh
   git clone https://gitlab.info.uqam.ca/equipe_1_inm5151/calendus-2025.git
   cd calendus-2025
   ```

2. Installez les dépendances :

   ```sh
   npm install
   ou
   yarn install
   ou
   pnpm install
   ou
   bun install
   ```

3. Compilez le projet :

   ```sh
   npm run build
   ```

4. Exécutez le projet :
   ```sh
   npm start
   ```

Ou: lancer la commande suivante.

```sh
npm install ; npm run lint:fix ; npm run type-check ; npm run format ; npm run build ; npm run start
```

Finalement, ouvrez votre navigateur et accédez à `http://localhost:3000`.

Alternativement, vous pouvez lancer le projet en mode développement avec la commande suivante :

```sh
npm run dev
```

## 🧪 Tests

Les tests n'ont pas encore été créés en raison du dysfonctionnement du CI/CD sur GitLab de l'UQAM.

## ✍️ Auteurs 

Ce projet a été réalisé par les étudiants suivants dans le cadre du cours INM5151 à l'UQAM :

- Lemire Lohan

- Potvin Alexis

- Delisle-Arnold Gwendal

- Lambert Nathan

## 📦 Dépendances

- [React](https://reactjs.org/)
- [Next.js](https://nextjs.org/)
- [Clerk](https://clerk.dev/)
- [Prisma](https://www.prisma.io/)
- [Radix UI](https://www.radix-ui.com/)
- [Class Variance Authority](https://cva.style/)
- [clsx](https://github.com/lukeed/clsx)
- [date-fns](https://date-fns.org/)
- [Lucide React](https://lucide.dev/)
- [Next Themes](https://github.com/pacocoursey/next-themes)
- [React Day Picker](https://react-day-picker.js.org/)
- [React Spinners](https://www.davidhu.io/react-spinners/)
- [Tailwind Merge](https://github.com/dcastil/tailwind-merge)
- [Tailwind CSS Animate](https://github.com/joe-bell/tailwindcss-animate)
- [prettier](https://prettier.io/)

## 📰 Références

- [Documentation React](https://reactjs.org/docs/getting-started.html)
- [Documentation Next.js](https://nextjs.org/docs)
- [Clerk Documentation](https://docs.clerk.dev/)
- [Prisma Documentation](https://www.prisma.io/docs)
- [Radix UI Documentation](https://www.radix-ui.com/docs)
- [Class Variance Authority Documentation](https://cva.style/docs)
- [clsx Documentation](https://github.com/lukeed/clsx#readme)
- [date-fns Documentation](https://date-fns.org/docs)
- [Lucide React Documentation](https://lucide.dev/docs)
- [Next Themes Documentation](https://github.com/pacocoursey/next-themes#readme)
- [React Day Picker Documentation](https://react-day-picker.js.org/docs)
- [React Spinners Documentation](https://www.davidhu.io/react-spinners/)
- [Tailwind Merge Documentation](https://github.com/dcastil/tailwind-merge#readme)
- [Tailwind CSS Animate Documentation](https://github.com/joe-bell/tailwindcss-animate#readme)
- [prettier Documentation](https://prettier.io/docs/en/index.html)
