# FindIt – Smart Campus Lost & Found Platform

FindIt is a web-based platform designed to help students and staff report, search for, and recover lost belongings within a campus.

It brings lost-item reports, found-item reports, image uploads, possible-match suggestions, claim submissions, and admin verification together in one place.

## 🌐 Live Demo

[Visit FindIt](https://find-it-one-black.vercel.app/)

## 📌 About the Project

Losing personal belongings on campus can be stressful. Finding the owner of an item that has been found can also be difficult.

FindIt aims to simplify this process by providing a centralised platform where students and staff can report lost or found items, discover possible matches, and submit claims.

## 🏙️ Chosen Challenge Vertical – Smart Infrastructure

FindIt addresses a campus-level infrastructure problem by providing a centralised digital system for managing lost and found belongings.

It improves coordination between students, staff, and administrators through organised reporting, searchable records, claim management, and notifications.

## 🧠 Approach and Logic

FindIt follows a structured approach to manage the lost-and-found process:

- **Report Management:** Users submit details of lost or found belongings.
- **Image Upload:** Users can attach images to lost and found reports.
- **Rule-Based Matching:** The platform compares available report details, such as item category, keywords, date, and campus location, to suggest possible matches.
- **Claim Management:** Users submit claims with explanations to support their ownership.
- **Admin Verification:** Administrators review claims and approve or reject them.
- **Status Updates:** Approved claims update the linked reports to show that the item has been returned.
- **Notifications:** Users and administrators receive relevant claim notifications.

The current matching system uses rule-based logic and does not use AI.

## ✨ Features

### Student / Staff Features

- User registration and login
- Submit lost-item reports
- Submit found-item reports
- Upload images with lost and found reports
- Browse lost and found reports
- Search and filter reports by keyword and category
- View detailed report information
- Rule-based possible-match suggestions
- Submit claims with ownership explanations
- Link a claim to a personal lost-item report
- Track reports and claims
- View notification history
- Receive claim status updates

### Admin Features

- Dedicated admin dashboard
- View and verify submitted claims
- Approve or reject claims
- Automatically update linked reports when a claim is approved
- View dashboard statistics
- Receive claim notifications

**Privacy:** The found item's collection location is intended to be revealed to the claimant only after admin approval.

## 🛠️ Technology Stack

| Technology | Purpose |
|---|---|
| React.js | Frontend development |
| Vite | Development server and build tool |
| CSS | Styling and responsive design |
| Supabase Auth | User authentication |
| PostgreSQL | Database |
| Supabase Client SDK | Connecting the application to Supabase |
| Supabase Storage | Storing uploaded item images |
| Supabase Row Level Security (RLS) | Database access control |
| Supabase Realtime | Live updates and notifications |
| GitHub | Version control and code storage |
| Vercel | Application hosting |

## ⚙️ How It Works

1. Students or staff sign in.
2. They submit a lost-item or found-item report, optionally including an image.
3. Report information is stored in the Supabase database.
4. Users browse reports and view detailed item information.
5. FindIt compares reports and suggests possible matches through rule-based matching.
6. A user submits a claim with an explanation of ownership.
7. An admin reviews the claim and approves or rejects it.
8. When approved, the linked reports are updated to show that the item has been returned.
9. Notifications keep users informed about claim updates.

## 🗄️ Database Structure

FindIt uses PostgreSQL through Supabase.

The main database tables are:

| Table | Purpose |
|---|---|
| `lost_reports` | Stores lost-item reports |
| `found_reports` | Stores found-item reports |
| `claims` | Stores submitted claims |
| `admin_users` | Identifies authorized administrators |
| `notifications` | Stores user notifications |
| `profiles` | Stores additional user profile information |

Uploaded item images are stored using Supabase Storage.

## 📋 Assumptions

- Students and staff have access to the platform and can register for an account.
- Users provide accurate information when reporting lost or found items.
- The platform is intended for use within a campus environment.
- Administrators are responsible for reviewing and verifying ownership claims.
- Possible matches are suggestions and require verification.
- Internet connectivity is required to access the platform.

## 🔮 Future Enhancements

The following features are planned for future development:

- AI-powered matching
- AI-based image recognition
- AI-assisted claim verification
- Semantic matching and more advanced matching capabilities
- Dedicated mobile application

## 🔐 Security

- Supabase Authentication is used for user authentication.
- Row Level Security (RLS) is enabled on database tables.
- Storage upload policies restrict authenticated users to their own image folders.
- The frontend uses a Supabase publishable key.
- Private service-role keys and database credentials must never be exposed in frontend code or public repositories.

## 👩‍💻 Project Information

**Project Name:** FindIt – Smart Campus Lost & Found Platform

**Selected Vertical:** Smart Infrastructure

**Repository:** GitHub – FindIt

**Development Branch:** `findit-2.0`

**Live Application:** https://find-it-one-black.vercel.app/

---

*FindIt – Making lost things easier to find.*
