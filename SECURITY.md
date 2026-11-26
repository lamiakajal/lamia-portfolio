# Security Policy

## Supported versions

Only the latest version on the `main` branch (the one running on
[lamiakajal.com](https://www.lamiakajal.com)) is supported. Older commits do not get fixes.

## Reporting a vulnerability

**Please do not report security problems in a public issue or pull request.**

1. Email **contact@lamiakajal.com** with the subject `Security: lamia-portfolio`.
   If private vulnerability reporting is turned on for this repository, you can also use the
   **Security** tab, then **Report a vulnerability**.
2. Include:
   - what the problem is and which page, endpoint or file it affects,
   - clear steps to reproduce it (or a proof of concept),
   - what an attacker could do with it,
   - your name or handle if you would like to be credited.
3. Give me reasonable time to fix it before you share it with anyone else.

I will acknowledge your report as soon as I can, keep you updated, and thank you in public
(if you want that) once it is fixed.

## What is in scope

- Login and sessions (email and password, Google, GitHub)
- The admin pages and anything that should only be reachable by the admin
- The contact form, chat and file, picture or voice uploads
- Blog content and comments (for example cross-site scripting)
- Exposure of private data (messages, accounts, visitor records)

## What is out of scope

- Reports that only say a header or setting is "missing" without a real way to abuse it
- Spam, brute-force or denial-of-service tests that put load on the live site
- Social engineering or physical attacks
- Problems in third-party services (Vercel, MongoDB, Cloudinary, Resend, GitHub, Google).
  Please report those to the service itself.

Please test only with your own accounts and data, and do not access, change or delete
other people's information.
