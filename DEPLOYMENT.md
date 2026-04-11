# DentWise Deployment Guide

This document provides instructions for deploying DentWise to Vercel.

## Deployment Steps

1.  **Vercel Account**: Ensure you have a Vercel account linked to your GitHub repository.
2.  **New Project**: Select "New Project" in Vercel and import the `dentwise` repository.
3.  **Environment Variables**: During the import process, add the following environment variables:

| Variable | Description |
| :--- | :--- |
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` | Clerk Publishable Key |
| `CLERK_SECRET_KEY` | Clerk Secret Key |
| `DATABASE_URL` | Prisma/Neon Database URL |
| `RESEND_API_KEY` | Resend API Key for emails |
| `NEXT_PUBLIC_VAPI_API_KEY` | Vapi API Key |
| `NEXT_PUBLIC_VAPI_ASSISTANT_ID` | Vapi Assistant ID |
| `ADMIN_EMAIL` | Administrator Email |
| `NEXT_PUBLIC_APP_URL` | (Optional) Production URL. If not set, Vercel's URL will be used. |

4.  **Build Configuration**: Vercel should automatically detect Next.js. The default build command will run `npm run build`, which is configured as `prisma generate && next build`.

## Prisma Setup

The build script includes `prisma generate`. ensure your `DATABASE_URL` is accessible from Vercel's IP addresses (Neon allows this by default).

## Post-Deployment

- Test the clerk login/signup flow.
- Verify the AI dental assistant (Vapi) is working.
- Check if emails are being sent via Resend.
