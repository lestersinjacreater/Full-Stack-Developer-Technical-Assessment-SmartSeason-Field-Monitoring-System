# SmartSeason - Field Monitoring System

A full-stack web application for tracking crop progress across multiple fields during a growing season. This system supports two user roles (Admin Coordinator and Field Agents) to enable comprehensive field monitoring and management.

## Overview

SmartSeason helps agricultural operations:
- Track crop progress across multiple fields
- Assign fields to field agents for monitoring
- Monitor field status in real-time (Active, At Risk, Completed)
- Record field observations and updates
- Manage field lifecycle from planting to harvest

## Tech Stack

- **Frontend**: Next.js 16, React 19, TypeScript, Tailwind CSS, ShadCN UI
- **Backend**: Next.js API Routes
- **Database**: Firebase Firestore (NoSQL)
- **Authentication**: Firebase Authentication
- **Styling**: Tailwind CSS with custom components

## Key Features

### User Roles

#### Admin (Coordinator)
- View all fields across the operation
- Create and manage fields
- Assign fields to field agents
- Monitor all field updates and observations
- View comprehensive dashboard with all field statuses
- Track field agent activities

#### Field Agent
- View only assigned fields
- Update field stage progression (Planted → Growing → Ready → Harvested)
- Add field observations and notes
- View personal dashboard with assigned fields
- Track their own updates

### Field Management
- Create fields with name, crop type, and planting date
- Automatic field stage progression
- Field status calculation based on:
  - Current stage
  - Planting date
  - Time elapsed

### Field Status Logic

The system calculates field status dynamically:

**Status Determination:**
- **Completed**: Field is in "Harvested" stage
- **At Risk**: Field is in "Growing" stage AND more than 120 days have passed since planting (indicates slow progress)
- **Active**: All other cases (Planted stage, Growing stage within timeline, Ready stage)

This logic ensures:
- Early identification of fields that aren't progressing as expected
- Proactive monitoring of potential issues
- Clear visibility into field health across the operation

## Setup Instructions

### Prerequisites
- Node.js 18+ and npm
- Firebase project with Firestore and Authentication enabled

### 1. Clone the Repository
```bash
git clone <repository-url>
cd smartseason
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Firebase Setup

1. Create a Firebase project at https://console.firebase.google.com
2. Enable Firestore Database (Start in production mode)
3. Enable Authentication (Email/Password)
4. Copy your Firebase config from Project Settings
5. Create `.env.local` file:
```bash
cp .env.local.example .env.local
```
6. Add your Firebase credentials to `.env.local`

### 4. Initialize Firestore Collections

The application will automatically create the following Firestore structure:

```
users/
  - {userId}: User document with role and profile
  
fields/
  - {fieldId}: Field document with crop details
  
fieldUpdates/
  - {updateId}: Field update records with observations
```

### 5. Create Demo Accounts

The application will automatically create users when they register. For testing:

**Admin Account:**
- Email: admin@smartseason.com
- Password: password123
- Role: Admin

**Field Agent Account:**
- Email: agent@smartseason.com
- Password: password123
- Role: Field Agent

### 6. Run Development Server
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Project Structure

```
app/
  ├── page.tsx              # Authentication page (login/register)
  ├── layout.tsx            # Root layout with AuthProvider
  ├── globals.css           # Global styles
  └── dashboard/
      ├── page.tsx          # Dashboard router
      ├── admin/page.tsx    # Admin dashboard
      └── agent/page.tsx    # Field agent dashboard

components/
  ├── auth/
  │   └── auth-forms.tsx    # Login and registration forms
  ├── fields/
  │   ├── field-form.tsx    # Create/edit field form
  │   ├── field-card.tsx    # Field display card
  │   └── field-updates.tsx # Field update form and list
  ├── dashboard/
  │   └── dashboard-widgets.tsx # Dashboard summary components
  └── ui/                   # ShadCN UI components

lib/
  ├── firebase.ts           # Firebase configuration
  ├── auth-context.tsx      # Authentication context
  ├── types.ts              # TypeScript type definitions
  ├── fieldStatus.ts        # Field status computation logic
  └── utils.ts              # Utility functions
```

## Design Decisions

### 1. **Firestore Over Traditional Database**
**Decision**: Use Firebase Firestore for the database
**Rationale**:
- Real-time updates without polling
- Automatic scaling
- Integrated with Firebase Authentication
- Simplified deployment without server infrastructure
- Perfect for MVP/small-to-medium operations

### 2. **Client-Side State Management via Context API**
**Decision**: Use React Context for authentication state
**Rationale**:
- No external state management library needed
- Simple and sufficient for current scope
- Built-in to React, minimal dependencies
- Sufficient for two user roles

### 3. **Field Status Computation Logic**
**Decision**: Calculate status based on stage, planting date, and elapsed time
**Rationale**:
- Avoids storing redundant status data
- Status automatically updates as time passes
- "At Risk" detection helps identify slow-progressing fields
- 120-day threshold is configurable for different crops

### 4. **Role-Based Access Control**
**Decision**: Implement at UI and data query level
**Rationale**:
- Simple role-based authorization (admin vs field_agent)
- Data filtering in Firestore queries (agents only see assigned fields)
- UI routes protect dashboards based on role
- Sufficient for MVP; can be extended with Firestore security rules

### 5. **Next.js App Router with TypeScript**
**Decision**: Use modern Next.js 16 with App Router
**Rationale**:
- Modern React patterns (Server/Client components)
- Built-in API routes
- TypeScript for type safety
- Tailored for full-stack development

## Assumptions

1. **Single Operation/Farm**: The system assumes one agricultural operation. Multi-tenant features can be added later.

2. **Field Stages Are Sequential**: Fields must progress through stages in order (Planted → Growing → Ready → Harvested). Regression isn't supported.

3. **At-Risk Threshold**: 120 days in Growth stage without progression is considered "At Risk". This can be adjusted per crop type.

4. **Simple Role Model**: Two fixed roles (Admin, Field Agent). More granular permissions can be added.

5. **Email-Based Authentication**: Uses email/password authentication. Social auth or SSO can be added.

6. **No Real-Time Notifications**: Updates are polled on page refresh. Real-time WebSocket updates can be added.

## Demo Workflow

### As Admin:
1. Login with admin@smartseason.com / password123
2. Create new fields (e.g., "North Field", "South Field")
3. Assign fields to field agents
4. View all fields and their status
5. Monitor updates from field agents

### As Field Agent:
1. Login with agent@smartseason.com / password123
2. View assigned fields on dashboard
3. Update field stage progression as crop grows
4. Add observations and notes about the field
5. Track field status changes

## API Routes

The application uses Firestore for data persistence and Firebase Authentication for user management. Data is fetched directly from Firestore on the client-side using React hooks, following modern Next.js patterns.

## Security Considerations

For production deployment, implement:

1. **Firestore Security Rules**: Restrict data access based on user role and ownership
2. **Environment Variable Protection**: Never expose Firebase config in frontend (currently public keys only)
3. **Input Validation**: Add validation for all form inputs
4. **Rate Limiting**: Implement rate limiting on authentication
5. **HTTPS Enforcement**: Ensure all traffic is encrypted
6. **Audit Logging**: Log all field admin actions

## Future Enhancements

1. **Advanced Analytics**: Charts and trends for field performance
2. **Weather Integration**: Real-time weather data for fields
3. **Multi-Tenant Support**: Support multiple farms/operations
4. **Mobile App**: React Native companion app for field agents
5. **Push Notifications**: Alert admins of at-risk fields
6. **Photo Uploads**: Field agents can attach photos to updates
7. **Document Storage**: Store field documents in Firebase Storage
8. **Crop-Specific Settings**: Different stage definitions per crop
9. **Export/Reporting**: Generate reports for analysis
10. **Role-Based Permissions**: Granular permission system

## Deployment

### Deploy to Vercel (Recommended)
```bash
vercel
```

### Deploy to Other Platforms
1. Build the project: `npm run build`
2. Start production server: `npm run start`
3. Set environment variables on your hosting platform

## Troubleshooting

### Fields Not Loading
- Check Firebase Firestore connection
- Verify `.env.local` has correct Firebase credentials
- Check browser console for errors

### Authentication Issues
- Ensure Firebase Authentication is enabled
- Check email/password in demo accounts
- Clear browser cache and try again

### UI Components Not Rendering
- Run `npm run lint` to check for errors
- Verify ShadCN components are installed: `npm list shadcn`
- Check Tailwind CSS compilation

## Contributing

1. Create a feature branch
2. Make changes following the established patterns
3. Test locally with `npm run dev`
4. Submit a pull request

## License

This project is part of the SmartSeason Field Monitoring System technical assessment.

## Support

For issues or questions, please refer to the Firebase documentation or contact the development team.
