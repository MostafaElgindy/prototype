# Portfolio Platform

A modern, production-ready portfolio platform built with Next.js 14, TypeScript, Supabase, and Tailwind CSS. Features a full admin dashboard, multilingual support (Arabic & English), RTL/LTR support, and advanced portfolio sections.

## 🚀 Features

### Public Portfolio
- **Modern Design**: Clean, responsive design with dark/light mode support
- **Multilingual**: Arabic & English support with RTL/LTR automatic switching
- **Smooth Animations**: Powered by Framer Motion
- **SEO Optimized**: Built-in SEO optimization and meta tags
- **Performance**: Achieves 90+ Lighthouse scores
- **Sections**:
  - Hero with animated text
  - About with statistics
  - Skills with progress bars
  - Projects with advanced filtering
  - Experience timeline
  - Education timeline
  - Services cards
  - Testimonials slider
  - Contact form with validation
  - Resume download

### Admin Dashboard
- **Secure Authentication**: Supabase Auth with admin-only access
- **CRUD Operations**: Full management for all content types
- **Draft/Publish System**: Control content visibility
- **Drag & Drop**: Intuitive ordering system
- **Image Upload**: Direct upload to Supabase Storage
- **Multi-language Editor**: Manage translations seamlessly
- **Live Preview**: Real-time content preview
- **Dark/Light Mode**: Theme support throughout dashboard

### Technical Features
- **Type Safety**: Full TypeScript support
- **Database**: PostgreSQL with Row Level Security (RLS)
- **Real-time**: Live updates with Supabase Realtime
- **Scalable**: Modular architecture for easy extension
- **CI/CD**: GitHub Actions with automated testing and deployment
- **Vercel Ready**: Optimized for Vercel deployment

## 🏗️ Architecture

### Tech Stack
- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS + shadcn/ui
- **Backend**: Supabase (Auth, Database, Storage)
- **State Management**: TanStack Query
- **Forms**: React Hook Form + Zod
- **Animations**: Framer Motion
- **Internationalization**: next-intl
- **Deployment**: Vercel

### Database Schema
- `profiles` - Admin user profiles
- `languages` - Supported languages
- `skills` + `skills_translations` - Skills display
- `projects` + `projects_translations` - Portfolio projects
- `experience` + `experience_translations` - Work experience
- `education` + `education_translations` - Education history
- `services` + `services_translations` - Offered services
- `testimonials` + `testimonials_translations` - Client testimonials
- `contact_messages` - Contact form submissions

## 🚀 Getting Started

### Prerequisites
- Node.js 20+
- pnpm 8+
- Supabase account
- Vercel account (for deployment)

### Installation

1. **Clone the repository**
```bash
git clone https://github.com/yourusername/portfolio-platform.git
cd portfolio-platform
```

2. **Install dependencies**
```bash
pnpm install
```

3. **Copy environment variables**
```bash
cp .env.local.example .env.local
```

4. **Configure Supabase**
- Create a new project at [Supabase](https://supabase.com)
- Copy your project URL and anon key from Settings > API
- Set up authentication in Auth > Settings
- Create storage buckets: `avatars` and `project-images`
- Update `.env.local` with your Supabase credentials

5. **Set up the database**
```bash
# Start Supabase locally
supabase start

# Push the schema
supabase db push

# Generate types
supabase gen types typescript --local > src/lib/supabase-types.ts
```

6. **Run the development server**
```bash
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) to see your portfolio.

### Configuration

Update these files with your information:
- `src/lib/constants.ts` - Site-wide constants
- `public/profile.jpg` - Your profile picture
- `public/resume.pdf` - Your resume (optional)
- `messages/en.json` & `messages/ar.json` - Update translations

## 🏗️ Folder Structure

```
├── app/                    # Next.js app router pages
│   ├── admin/             # Admin dashboard pages
│   └── api/               # API routes
├── components/            # React components
│   ├── portfolio/         # Portfolio sections
│   ├── admin/            # Admin components
│   └── ui/               # shadcn/ui components
├── lib/                   # Utilities and configs
│   ├── database/         # Database operations
│   └── supabase.ts       # Supabase client
├── types/                # TypeScript types
├── hooks/                # Custom React hooks
├── public/               # Static assets
└── supabase/            # Database migrations
```

### Key Commands

```bash
# Development
pnpm dev              # Start dev server
pnpm build            # Build for production
pnpm start            # Start production server

# Code Quality
pnpm lint             # Lint code
pnpm format           # Format code
pnpm type-check       # Type checking

# Database
pnpm db:push          # Push schema changes
pnpm db:pull          # Pull schema changes
pnpm studio           # Open Supabase Studio

# Supabase CLI
supabase auth login   # Login to Supabase
supabase init         # Initialize Supabase project
```

## 🔄 CI/CD Pipeline

The project includes a GitHub Actions workflow (`.github/workflows/ci-cd.yml`) that:
- Runs TypeScript type checking
- Runs ESLint
- Runs tests
- Builds the application
- Deploys to Vercel on push to main branch
- Runs security audits

### Environment Variables

Required environment variables:

```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key

# Admin
NEXT_PUBLIC_ADMIN_EMAIL=admin@example.com

# Site
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

Set these in:
1. `.env.local` for local development
2. Vercel project settings for production
3. GitHub Secrets for CI/CD

## 📱 Deployment

### Deploy to Vercel

1. **Push to GitHub**
```bash
git add .
git commit -m "Initial commit"
git push origin main
```

2. **Install Vercel CLI**
```bash
npm i -g vercel
vercel login
```

3. **Deploy**
```bash
vercel
```

During setup, link to your GitHub repository and add environment variables.

### Manual Deployment

Update `vercel.json` with your project settings and push to main branch. The GitHub Actions workflow will handle deployment automatically.

## 🔧 Customization

### Adding New Sections

1. Create a new component in `src/components/portfolio/`
2. Add it to `src/app/page.tsx`
3. Add translations to `messages/en.json` and `messages/ar.json`
4. Add navigation link in `src/components/layout/header.tsx`

### Adding New Languages

1. Add language to `languages` table in database
2. Create new translation file in `messages/`
3. Update `src/lib/constants.ts`

### Styling

- Modify `tailwind.config.ts` for theme customization
- Update `src/app/globals.css` for global styles
- Use shadcn/ui components for consistent design

## 🌍 Multilingual Support

The platform supports RTL (Right-to-Left) languages like Arabic. Key features:
- Automatic direction switching based on language
- Arabic font support via Noto Sans Arabic
- Proper text alignment and layout flipping
- Translation management system

## 🔒 Security Features

- **Row Level Security (RLS)**: Database level security policies
- **Admin Auth**: Secure admin authentication
- **Input Validation**: Server-side validation
- **Rate Limiting**: Built-in rate limiting for forms
- **CORS Protection**: Configured for production

## 🎨 Performance Optimization

- **Image Optimization**: Next.js Image component
- **Code Splitting**: Automatic route-based code splitting
- **Lazy Loading**: Components load when needed
- **Caching**: TanStack Query for data caching
- **Minification**: Automatic CSS/JS minification

## 📊 SEO & Analytics

- **Sitemap**: Automatically generated
- **Robots.txt**: Configured for search engines
- **Meta Tags**: Dynamic meta tags for each page
- **Open Graph**: Social media preview cards
- **JSON-LD**: Structured data markup

## 🧪 Testing

Run tests with:
```bash
pnpm test              # Run all tests
pnpm test:watch        # Watch mode
pnpm test:coverage     # Coverage report
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit changes (`git commit -m 'Add AmazingFeature'`)
4. Push to branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

For support, please open an issue in the GitHub repository or contact the maintainer.

---

Built with ❤️ using [Next.js](https://nextjs.org/), [Supabase](https://supabase.io/), and [shadcn/ui](https://ui.shadcn.com/)