# SparkleClean

A complete cleaning-service booking website for Dhaka, Bangladesh — an original
fictional brand built as static HTML/CSS/JS for GitHub Pages.

## Features

- 20 cleaning services with flat ৳ pricing, search / category filter / sort /
  grid-list toggle and favourites
- Service detail pages with inclusions, price-by-home-size tables and reviews
- 4-step booking wizard (service & home, date & time slots, add-ons & cleaner
  preference, address) with a live price summary
- Checkout with promo codes (SPARKLE20, FIRSTCLEAN, EIDREADY) and payment
  method selection: bKash, Nagad, card or cash after service. No card numbers,
  PINs or wallet credentials are ever collected.
- 10 cleaner profiles with ratings, areas, specialities, search/filter/sort
  and follow/favourite
- Recurring weekly / fortnightly / monthly plans with a live price calculator
  (home size, bedrooms, bathrooms, frequency)
- Service-area checker for 20 Dhaka neighbourhoods plus a waitlist form
- Accounts with salted-hash passwords kept only in the browser
  (signup / login / forgot-password with reset code)
- Dashboard: upcoming and completed bookings, reschedule, cancel, star
  ratings, saved services and cleaners, profile editing, password change and
  CSV export of bookings
- Blog with 4 articles, FAQ with search, contact form with message reference,
  dark/light theme, fully responsive layout

All state persists in `localStorage` under the `sc_` prefix. Images are real
free-license Pexels photography downloaded into `images/`; see
`images/SOURCES.md` for subjects, IDs and license details.
