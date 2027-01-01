# DairyConnect Karnataka

A complete, beginner-friendly dairy farming knowledge and management platform tailored for Karnataka, built with **React**, **Vite**, **TypeScript**, **Tailwind CSS**, **Three.js / React Three Fiber**, and **Recharts**.

## Modules Implemented
- **Home Page**: Bilingual (English / ಕನ್ನಡ) hero, district-aware insight strip, 6-step beginner roadmap, featured breeds, 3D shed preview, feeding/healthcare highlights, schemes, and farmer stories.
- **Beginner's Dairy Farming Guide**: 6 interactive steps with persistent readiness checklists (`localStorage`).
- **Karnataka Cow Breeds Directory**: Hallikar, Amrit Mahal, Malnad Gidda, Deoni, Gir, Sahiwal, Red Sindhi, Jersey Crossbred, and HF Crossbred—with origin/purpose filters, indicative yield ranges, honest draught vs dairy distinctions, detail modal, and side-by-side comparison.
- **Cattle Feeding & Nutrition**: Fodder categories, daily routine schedule, and interactive daily ration estimator with Recharts visualization.
- **Cow Healthcare & Veterinary Guide**: Urgent warning signs, vaccination/deworming awareness table, disease accordion, calving/calf care, and heat-stress prevention.
- **Interactive 3D Cow Shelter Designer**: Genuine Three.js / React Three Fiber rotatable 3D shed with camera presets, dynamic herd layouts (2–5, 5–15, 15–30, Custom), roof cutaway toggle, 7 clickable structural components, and a synced interactive 2D SVG Blueprint.
- **Dairy Farm Investment & Profit Calculator**: Fully editable assumptions (including dry period, wastage, calf rearing, and separate manure income), Recharts bar & break-even line charts, CSV export, and print-to-PDF report.
- **Government Schemes & Subsidies**: Searchable directory (NLM, AHIDF, KCC, KMF, State initiatives, Livestock Insurance) linking directly to official portals without fabricated figures.
- **Farmer Survey & Video Library**: Filterable field case templates, consent indicators, low-bandwidth mode, captions/transcript toggle, **Real Farmer vs Recommended Practice** comparison table, and submission workflow (`Pending` → Admin approval).
- **Farmer Learning Community**: Q&A forum with search, category filters, ask modal, replies, upvotes, and report flagging.
- **My First Dairy Farm Planner**: Interactive starter planner linking directly to the 3D Shed Designer and Profit Calculator.
- **Admin CMS Portal**: Live prototype connected to the exact same state store—dashboard KPIs, role selector (`Super Admin`, `Content Admin`, `Surveyor`, `Veterinary Expert`, `Editor`), Breeds & Schemes CRUD, Video Approval Queue, Community Moderation, and Audit History Log.

## Run Locally
```bash
npm install --legacy-peer-deps
npm run dev
```

Build for production:
```bash
npm run build
```

## Notes
- This build is a self-contained frontend web application persisted in `localStorage` so the public platform and Admin CMS sync instantly without needing an external database.
- For production multi-user deployment as outlined in the project brief, wire the React context actions to a Node.js/Express REST API backed by PostgreSQL (Prisma/Sequelize), JWT role-based auth, and Cloudinary/S3 media storage.
