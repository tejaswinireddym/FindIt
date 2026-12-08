# FindIt – Smart Campus Lost & Found Platform

**FindIt** is a web-based platform designed to help students and staff report, search for, and recover lost belongings within a campus.

It brings lost-item reports, found-item reports, claim submissions, and admin verification together in one place.

## 🌐 Live Demo

[Visit FindIt](https://find-it-one-black.vercel.app/)

## 📌 About the Project

Losing personal belongings on campus can be stressful. Finding the owner of an item that has been found can also be difficult.

FindIt aims to simplify this process by providing a centralized platform where students and staff can report lost or found items, discover possible matches, and submit claims.

## ✨ Features

### Student / Staff Features
- User registration and login
- Submit lost-item reports
- Submit found-item reports
- Browse, search, and filter reports
- Rule-based possible-match suggestions
- Submit claims with ownership explanations
- Link claims to personal lost-item reports
- Track reports and claims
- View notification history

### Admin Features
- Dedicated admin dashboard
- View and verify submitted claims
- Approve or reject claims
- Automatically update linked reports when a claim is approved
- View dashboard statistics
- Receive claim notifications

## 🛠️ Technology Stack

| Technology | Purpose |
|---|---|
| React.js | Frontend development |
| Vite | Development server and build tool |
| CSS | Styling and responsive design |
| Supabase Auth | User authentication |
| PostgreSQL | Database |
| Supabase Client SDK | Connecting the application to Supabase |
| Supabase Row Level Security (RLS) | Database access control |
| Supabase Realtime | Live updates and notifications |
| GitHub | Version control and code storage |
| Vercel | Application hosting |

## ⚙️ How It Works

1. Students or staff sign in.
2. They submit a lost-item or found-item report.
3. Report information is stored in the Supabase database.
4. Users browse reports and receive possible-match suggestions through rule-based matching.
5. A user submits a claim with an explanation of ownership.
6. An admin reviews the claim and approves or rejects it.
7. When approved, the linked reports are updated to show that the item has been returned.
8. Notifications keep users informed about claim updates.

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

## 🔮 Future Enhancements

The following features are planned for future development:

- AI-powered matching
- Image upload for lost and found reports
- AI-based image recognition
- AI-assisted claim verification
- More advanced matching capabilities

*Note: These are future enhancements. They are not part of the current implementation.*

## 🔐 Security

- Supabase Authentication is used for user authentication.
- Row Level Security (RLS) is enabled on the project's database tables.
- The frontend uses a Supabase publishable key.
- Private service-role keys should never be exposed in frontend code or public repositories.

## 👩‍💻 Project Information

**Project Name:** FindIt – Smart Campus Lost & Found Platform

**Repository:** [GitHub – FindIt](https://github.com/tejaswinireddym/FindIt)

**Development Branch:** `improved-version`

**Live Application:** [https://find-it-one-black.vercel.app/](https://find-it-one-black.vercel.app/)

---

**FindIt – Making lost things easier to find.**
