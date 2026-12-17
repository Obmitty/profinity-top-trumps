# Profinity Top Trumps

The team's Top Trumps cards and priority sheets.

- Sign in with a Profinity work email. You get a one-time link; no password. You stay signed in on that device.
- Everyone on the team can read every card. Each person can edit only their own; Tim can edit all.

## How it works

This repository holds only the shell: the sign-in page and the code that loads a card. The cards, and everything typed into them, live in Supabase behind the sign-in, so nothing private is in this repository.

- `index.html` – sign-in, the list of cards, and the page loader
- `config.js` – the Supabase project address and publishable key (safe to publish; access is enforced by the database rules)
- `tt-db.js` – connects a card to Supabase for saving and loading
