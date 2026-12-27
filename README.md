# InstaSave

A black-theme, mobile-friendly starter website for saving direct Instagram/Meta CDN media URLs that the user is authorized to download.

## Important limitation

This starter does **not** turn Instagram post/reel/story/profile URLs into media URLs. Instagram does not offer an unrestricted public endpoint for downloading arbitrary content. Do not add scraping, private-account access, login-cookie collection, watermark removal, or access-control bypasses.

For a full Instagram permalink workflow, integrate a provider/API that explicitly authorizes the use case, or use Meta's official APIs for eligible accounts and content. Verify the provider's current terms, privacy requirements, and pricing before connecting it.

## Run locally

Requires Node.js 20+.

The front end is static and the API route uses Vercel's serverless function format. The easiest local test is:

```bash
npm install -g vercel
vercel dev
```

Open the local URL shown by Vercel.

## Deploy free on Vercel

1. Create a GitHub repository and upload all files in this folder.
2. Sign in at https://vercel.com/ and choose **Add New → Project**.
3. Import the GitHub repository.
4. Keep the default settings and deploy.
5. Vercel will provide a public `*.vercel.app` address.

Free-plan limits and terms can change. Check Vercel's current pricing and acceptable-use policy.

## How the downloader works

- `index.html`, `style.css`, `app.js`: responsive user interface.
- `api/download.js`: accepts only HTTPS direct media URLs on Instagram/Meta CDN hostnames, fetches image/video content, and returns it as an attachment.
- 50 MB maximum response size.
- No user credentials or Instagram passwords are requested or stored.

## Before launch

- Add a privacy policy and terms of use.
- Add rate limiting and abuse monitoring if traffic grows.
- Add a contact/support address.
- Test on mobile and desktop.
- Do not imply affiliation with Instagram or Meta.
