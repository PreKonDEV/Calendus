# Calendus-2025

## 📝 Description

Calendus est une application web combinant un calendrier classique et un planificateur d'horaire intelligent. Contrairement aux calendriers traditionnels (Google Calendar, Outlook, etc.), Calendus génère automatiquement des horaires personnalisés en fonction des contraintes de l'utilisateur. Projet développé dans le cadre du cours INM5151 à l'UQAM.

## 🌟 Fonctionnalités principales

### 1. Gestion de multiples calendriers

- Système de "paires de calendriers" (calendrier manuel + calendrier généré)
- Navigation entre différents calendriers personnels

### 2. Affichage multi-vues

- Vue mensuelle, hebdomadaire, journalière et vue des tâches
- Interface adaptative et intuitive

### 3. Gestion des événements et tâches

- Création, modification et suppression d'événements et tâches
- Système de tâches avec dates d'échéance et statut de complétion
- Organisation visuelle par couleurs personnalisables

### 4. Planification intelligente

- Génération automatique d'horaires optimisés
- Paramètres de génération personnalisables
- Distinction claire entre éléments manuels et générés

### 5. Calendriers globaux

- Abonnement à des calendriers partagés
- Support des fichiers ICS
- Abonnements par défaut ou optionnels

## ℹ️ Prérequis

- Node.js
- npm
- Fichier `.env` (disponible sur demande)

## 🚀 Installation

```sh
git clone https://gitlab.info.uqam.ca/equipe_1_inm5151/calendus-2025.git
cd calendus-2025
npm install
npm run build
npm start
```

Pour le développement: `npm run dev`

## 🗃️ Structure de la base de données

### User (Utilisateur)

- Informations utilisateur (email, nom, préférences)
- Relations avec les calendriers et abonnements
- Settings stockés en JSON pour la personnalisation

### CalendarPair (Paire de calendriers)

- Concept central associant un calendrier manuel et un calendrier généré
- Contient 4 types d'éléments: `CreatedEvent`, `CreatedTask`, `GeneratedEvent`, `GeneratedTask`
- Paramètres spécifiques pour la génération d'horaires

### Événements et tâches

- Structure similaire pour les éléments manuels et générés
- Stockage des informations essentielles (titre, dates, description, etc.)
- Système de couleurs pour l'organisation visuelle

### GlobalCalendar (Calendrier global)

- Calendriers partagés au format ICS
- Relation many-to-many avec les utilisateurs via abonnements
- Options de catégorisation et d'affichage

## 🔄 Interactions fonctionnelles

- L'utilisateur crée des événements/tâches dans son calendrier manuel
- Le système génère un calendrier optimisé basé sur ces données et contraintes
- Les vues d'affichage montrent le contenu du calendrier actif et des abonnements
- L'utilisateur peut s'abonner à des calendriers globaux pour intégrer des événements externes

## ✍️ Auteurs

- Lemire Lohan
- Potvin Alexis
- Delisle-Arnold Gwendal
- Lambert Nathan

## 📦 Dépendances principales

React, Next.js, Clerk, Prisma, Radix UI, Tailwind CSS, date-fns
