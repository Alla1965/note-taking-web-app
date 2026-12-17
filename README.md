# Note-taking web app

Notes is a responsive web app for capturing ideas, organizing them with tags, and finding them again. Users can archive notes to keep their workspace focused and restore them when a project becomes active again.


## What I built

I developed the React interface and connected it to Supabase for authentication and data storage. I used React Router to give individual notes, tag views, and archived notes their own URLs.

On larger screens, users can browse the note list alongside the editor. On mobile, they can open a note in a dedicated view and return to the list when they finish editing.

**To do this challenge, you need a strong understanding of HTML, CSS, and JavaScript.**

## Features

- **Write and organize** — Create, edit, and delete notes. Assign multiple tags to a note and select a tag to see related entries.
- **Search** — Find a note by a word in its title, body, or tags, including within the archive.
- **Archive and restore** — Move finished work out of the active list without losing it.
- **Personalize the workspace** — Choose a color theme and font for comfortable reading.
- **Manage an account** — Sign in with email and password or Google, change a password, or request a reset link.
- 
## A closer look at search

Suppose you saved a supplier’s phone number in a note titled “Launch checklist.” Selecting the launch tag narrows the list to that project. Searching for “supplier” then finds the note even though the word appears only in the body.

I implemented this by applying the tag filter first, then matching the search term against the title, content, and tags. The search ignores capitalization and runs on the notes already loaded in the browser.

### Technology

-  React
-  JavaScript
-  React Router
-  Tailwind CSS
-  Supabase Auth
-  Vite
-  Vercel

## Developer

 **Alla Savranska** · [GitHub](https://github.com/Alla1965) · [LinkedIn](https://www.linkedin.com/in/alla-savranska/)

Available for freelance work on responsive React interfaces, search and filtering, and Supabase integration.
