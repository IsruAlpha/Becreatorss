# beCreator

Generate AI-powered Telegram posts that match your favorite creator's style and voice.

## Features

- 🎯 **Style Analysis**: Automatically analyzes a creator's writing style from their public Telegram posts
- 🤖 **AI Generation**: Uses Groq's Llama 3.3 70B model to generate posts matching the creator's voice
- 📸 **Profile Pictures**: Fetches and displays the creator's profile picture
- 🎨 **Modern Dark UI**: Clean, professional interface with dark mode support
- ⚡ **Fast & Responsive**: Built with Next.js 16 and Tailwind CSS 4

## Getting Started

1. Clone the repository:
```bash
git clone https://github.com/IsruAlpha/beCreator.git
cd beCreator
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env.local` file with your Groq API key:
```bash
GROQ_API_KEY=your_groq_api_key_here
```

4. Run the development server:
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to see the app.

## Tech Stack

- **Framework**: Next.js 16 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS 4
- **AI**: Groq API (Llama 3.3 70B Versatile)
- **Animations**: Framer Motion
- **Web Scraping**: Cheerio

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
