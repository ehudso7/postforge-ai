# PostForge AI

AI-powered social media content creation and scheduling Micro-SaaS.

**Live:** [postforge-ai-nine.vercel.app](https://postforge-ai-nine.vercel.app)

## Features Implemented
- AI content generator (OpenAI + mock fallback)
- Daily free tier rate limiting (5/day)
- Stripe Checkout integration (subscription)
- Scheduler UI with local persistence
- One-click copy
- Pricing page
- Security headers

## Environment Variables
```
OPENAI_API_KEY=
STRIPE_SECRET_KEY=
STRIPE_PRICE_ID_PRO=
STRIPE_WEBHOOK_SECRET=
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=
NEXT_PUBLIC_APP_URL=
```

## Deploy
Already connected to Vercel. Push to `main` auto-deploys.

## Next
- Supabase auth + DB for real user accounts and cloud scheduling
- Webhook handler for Stripe
- Real platform posting (X/LinkedIn APIs)
