# Folder Structure

This document describes the folder structure of the Mega Project MVP.

## Root Directory

```
mvp/
├── .kilo/                 # Kilo CLI configuration
├── .git/                  # Git version control
├── build/                 # Production build output
├── lambda-functions/      # AWS Lambda functions
├── node_modules/          # Node.js dependencies
├── public/                # Static assets served publicly
├── src/                   # Source code
├── .env                   # Environment variables
├── .gitignore             # Git ignore rules
├── package.json           # Node.js dependencies and scripts
├── tailwind.config.js     # Tailwind CSS configuration
└── README.md              # Project documentation
```

## Source Directory (`src/`)

```
src/
├── App.js                 # Main application component
├── App.test.js            # Application tests
├── index.js               # Application entry point
├── index.css              # Global styles
├── logo.svg               # Application logo
├── setupTests.js          # Test setup configuration
├── api/                   # API integration modules
├── assets/                # Static assets (images, fonts, etc.)
├── components/            # Reusable UI components
├── context/               # React Context providers
├── hooks/                 # Custom React hooks
├── lib/                   # Utility libraries
├── pages/                 # Page components (routes)
└── utils/                 # Utility functions
```

## Components Directory (`src/components/`)

```
components/
├── admin/                 # Admin-specific components
├── auth/                  # Authentication components (Login, SignUp)
├── common/                # Shared/common components
├── layout/                # Layout components (Header, Footer, Sidebar)
├── listings/              # Listing-related components
├── profile/               # User profile components
└── ui/                    # Base UI components (buttons, inputs, etc.)
```

## Pages Directory (`src/pages/`)

```
pages/
├── HomePage.js            # Home page component
├── LoginPage.js           # Login page component
├── SignUpPage.js          # Sign up page component
├── RoomsPage.js           # Rooms listing page
├── RoomDetailPage.js      # Room detail page
├── MessPage.js            # Mess listing page
├── MessDetailPage.js      # Mess detail page
├── OwnerMessPage.js       # Owner mess management page
├── OwnerRoomsPage.js      # Owner rooms management page
├── MyListingsPage.js      # User's listings page
├── SettingsPage.js        # User settings page
├── AboutPage.js           # About page
├── ContactPage.js         # Contact page
├── HelpPage.js            # Help page
├── ForgotPassword.js      # Forgot password page
└── NotFoundPage.js        # 404 page
```

## Public Directory (`public/`)

```
public/
├── index.html             # HTML template
├── manifest.json          # PWA manifest
├── robots.txt             # Robots exclusion rules
├── favicon.ico            # Favicon
├── favicon.png            # Favicon PNG
├── logo192.png            # App logo (192x192)
├── logo512.png            # App logo (512x512)
├── homepage_logo.png      # Homepage logo
└── assets/                # Additional public assets
```

## Build Directory (`build/`)

```
build/
├── index.html             # Built HTML file
├── asset-manifest.json    # Asset manifest
├── static/                # Static assets (JS, CSS, media)
├── favicon.ico            # Favicon
├── favicon.png            # Favicon PNG
└── homepage_logo.png      # Homepage logo
```

## Configuration Files

| File | Description |
|------|-------------|
| `package.json` | Node.js dependencies and npm scripts |
| `tailwind.config.js` | Tailwind CSS configuration |
| `postcss.config.js` | PostCSS configuration |
| `jsconfig.json` | JavaScript configuration for IDE |
| `.env` | Environment variables |
| `.gitignore` | Git ignore rules |
| `.kilo/kilo.json` | Kilo CLI configuration |

## Documentation Files

| File | Description |
|------|-------------|
| `README.md` | Main project documentation |
| `FOLDER_STRUCTURE.md` | This file - folder structure documentation |
| `prd.md` | Product requirements document |
| `BUG_FIXES_PLAN.md` | Bug fixes tracking |
| `TESTING_PLAN.md` | Testing strategy and plans |
| `RECOMMENDATION_SYSTEM_PLAN.md` | Recommendation system design |
| `REVIEW_RATING_PLAN.md` | Review and rating system design |
| `whiteboard.tldr` | Architecture/notes |
