# Cold Emails for Lady Nisy

AI-powered web app that generates personalized cold emails based on your sender profile, offer, and target prospect details.

## Features

- Generates a complete cold email with subject line + body
- Generates multiple variants in one request (1-5)
- Personalized prompt engineering for better outreach copy
- Adjustable tone and max word count
- Copy-to-clipboard from the UI
- Simple Express backend + static frontend

  <img width="1313" height="682" alt="image" src="https://github.com/user-attachments/assets/6fe84a9d-968d-4ba8-b2fa-ff39d9f66b62" />


## Quick Start

1. Install dependencies:

   ```bash
   npm install
   ```

2. Create environment file:

   ```bash
   copy .env.example .env
   ```

3. Choose a model provider in `.env`:

   ```env
   # openai or github
   MODEL_PROVIDER=openai

   # OpenAI settings
   OPENAI_API_KEY=your_openai_api_key_here
   OPENAI_MODEL=gpt-4o-mini

   # GitHub Models settings (GitHub PAT with models:read)
   GITHUB_MODELS_TOKEN=your_github_pat_with_models_read_scope
   GITHUB_MODELS_MODEL=openai/gpt-4.1-mini
   GITHUB_API_VERSION=2022-11-28

   PORT=3000
   ```

If you want to use GitHub Marketplace Models, set:

```env
MODEL_PROVIDER=github
```

4. Run the app:

   ```bash
   npm run dev
   ```

5. Open:

   http://localhost:3000

## API

### POST `/api/generate-email`

Body JSON fields:

- `senderName` (required)
- `senderCompany` (required)
- `senderOffer` (required)
- `targetCompany` (required)
- `senderRole`, `targetName`, `targetRole`, `painPoints`, `tone`, `emailGoal`, `callToAction`, `extraContext`, `maxWords`
- `variantCount` (optional, default `3`, min `1`, max `5`)

Response:

```json
{
   "emails": [
      "Subject: ...",
      "Subject: ..."
   ]
}
```

## Notes

- Put your real keys in project-root `.env` (next to `package.json`), not in `public/.env`.
- For GitHub Models, create a PAT with `models:read` permission.
