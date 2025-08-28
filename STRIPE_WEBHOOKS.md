# Configuration Stripe et Webhooks - OnlyFits

## Architecture Stripe

L'intégration Stripe utilise le plugin Better Auth Stripe qui gère automatiquement la plupart des événements webhook.

### Événements gérés automatiquement par Better Auth

- `checkout.session.completed` → Création d'abonnement
- `customer.subscription.updated` → Mise à jour d'abonnement  
- `customer.subscription.deleted` → Suppression d'abonnement
- `invoice.payment_succeeded` → Paiements récurrents

### Événements custom gérés par notre code

#### Stripe Connect
- `account.updated` → Promotion USER → CREATOR quand le compte est activé
- `account.application.deauthorized` → Rétrogradation CREATOR → USER

### Configuration Webhook Stripe Dashboard

URL du webhook : `https://votre-domaine.com/api/auth/stripe/webhook`

Événements à sélectionner :
```
✅ checkout.session.completed
✅ customer.subscription.created
✅ customer.subscription.updated  
✅ customer.subscription.deleted
✅ invoice.payment_succeeded
✅ invoice.payment_failed
✅ account.updated (pour Stripe Connect)
✅ account.application.deauthorized (pour Stripe Connect)
```

### Flux de paiement

1. **Utilisateur s'abonne**
   - `upgradeSubscription()` → Stripe Checkout avec metadata `creatorId`
   - `checkout.session.completed` → Better Auth crée l'abonnement
   - `onSubscriptionComplete` → Transfert automatique 95%/5%

2. **Paiements récurrents**
   - `invoice.payment_succeeded` → Better Auth détecte le paiement
   - `onSubscriptionUpdate` → Nouveau transfert vers le créateur

3. **Stripe Connect**
   - Créateur configure son compte → `account.updated`
   - Role USER → CREATOR automatiquement

### Métadonnées importantes

Les métadonnées suivantes sont incluses dans chaque session Checkout :
```typescript
{
  creatorId: "creator_user_id",     // ID du créateur
  planName: "nom_du_plan",          // Nom du plan
  userId: "subscriber_user_id"      // ID de l'abonné
}
```

### Transferts automatiques

- **Commission plateforme** : 5%
- **Part créateur** : 95%
- **Devise** : EUR
- **Destination** : stripeAccountId du créateur

### Variables d'environnement requises

```bash
STRIPE_SECRET_KEY=sk_...
STRIPE_WEBHOOK_SECRET=whsec_...
BETTER_AUTH_URL=https://votre-domaine.com
```

## Hooks Better Auth utilisés

### `onSubscriptionComplete`
Appelé quand un nouvel abonnement est créé.
- Récupère le `creatorId` depuis les métadonnées
- Effectue le transfert initial vers le créateur

### `onSubscriptionUpdate`  
Appelé lors des renouvellements d'abonnement.
- Détecte les paiements récurrents
- Effectue les transferts de renouvellement

### `onSubscriptionCancel`
Appelé quand un abonnement est annulé.
- Logging et notifications optionnelles

### `getCheckoutSessionParams`
Personnalise les sessions Stripe Checkout.
- Ajoute les métadonnées `creatorId`
- Configure les options de checkout

## Migration depuis webhooks custom

L'ancienne architecture utilisait des fichiers webhook custom :
- ❌ `webhookHandlers.ts` (supprimé)
- ❌ `webhookHelpers.ts` (supprimé)
- ❌ `StripeConnectTransfer.ts` (supprimé)

Maintenant tout est géré par les hooks Better Auth dans `auth.ts`.

## Test en local

Pour tester les webhooks en local :

```bash
# Installer Stripe CLI
stripe listen --forward-to localhost:3000/api/auth/stripe/webhook

# Copier le webhook secret affiché dans .env.local
STRIPE_WEBHOOK_SECRET=whsec_...
```