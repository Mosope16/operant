# Landing Page Design: Operant

We need to build a premium, high-converting landing page for the Operant CMMS. The current landing page is functional but doesn't reflect the high-tech, modern SaaS aesthetic we want for the brand.

## Visual Direction

I've generated a mockup to serve as our North Star for the design. We will aim for a sleek, dark-mode aesthetic with vibrant emerald/teal accents, bold typography, and a modern layout.

![Operant Landing Page Mockup](/C:/Users/Mosopefoluwa/.gemini/antigravity-ide/brain/fc522a33-97c1-49f8-8446-57ca9c66546a/operant_landing_page_mockup_1787523139913.jpg)

## Proposed Changes

We will completely rebuild `src/app/page.tsx` into a multi-section, responsive landing page using Tailwind CSS and Framer Motion for micro-animations.

### 1. Dependencies
#### [NEW] Framer Motion & Lucide Icons
- Install `framer-motion` for smooth entrance and scroll animations.
- Ensure `lucide-react` is used for all iconography to maintain a crisp, consistent look.

### 2. Components
#### [MODIFY] `src/app/page.tsx`
- **Hero Section:** 
  - A dramatic, centered headline ("Maximize Asset Uptime & Efficiency") with a subtle glowing gradient background behind it.
  - Primary CTA (Sign Up) and Secondary CTA (Sign In).
- **Features Bento Grid:**
  - A 3x2 grid (on desktop) showcasing core features: Asset Lifecycle Tracking, Work Order Management, Preventive Maintenance, Mobile Access, and Analytics.
  - Each card in the grid will use a subtle glassmorphism effect (`bg-white/5 backdrop-blur-lg border-white/10`) and hover animations.
- **Footer:** A simple, clean footer with copyright and basic links.

## User Review Required

> [!IMPORTANT]
> Take a look at the generated mockup above! 
> Are you happy with this dark, high-tech industrial aesthetic with the emerald green accents? If you prefer a different accent color (e.g., electric blue, vivid purple), let me know before I start coding.

## Verification Plan
### Manual Verification
- Once built, you can navigate to `http://localhost:3000` to verify the responsive layout and animations.
- Click the CTAs to ensure they still correctly route to the Clerk authentication flow.
