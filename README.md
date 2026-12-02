# Bartender Helper

A small internal web app for bar staff: look up a cocktail spec, a spirit, or an
in-house syrup recipe in a couple of seconds, mid-service, instead of asking a
colleague who is already busy.

Built as a final project for the Web Application Development module at the
National College of Ireland, but the problem is one I had at work: the same
handful of questions came up every shift — what goes in this, which glass, what
is the garnish, how do we make that syrup and how long does it keep.

## What it does

- **Search cocktails** by name and open a full spec: ingredients with
  quantities and units, method, glassware, garnish and category.
- **Browse spirits and liqueurs**, filtered from the ingredient list.
- **Look up house syrups and preparations**, with their own ingredients,
  method and shelf life.
- **Stats endpoint** that counts cocktails per base spirit.

## Stack

| Layer | Technology |
|---|---|
| Runtime | Node.js |
| Server | Express 5 |
| Database | PostgreSQL (`pg`) |
| Front end | Vanilla JavaScript, HTML, CSS |
| Config | `dotenv` |

No front-end framework: the brief called for plain JavaScript, and the app is
small enough that it did not need one.

## Database design

Seven tables, normalised, with a junction table resolving the many-to-many
relationship between cocktails and ingredients.

```
categories ──┐
             ├──< cocktails >──── garnishes
glassware ───┘        │
                      │
             cocktail_ingredients   (junction: cocktail ↔ ingredient,
                      │              carrying quantity and unit)
                      │
                ingredients >──── syrups_and_preps
```

- `cocktail_ingredients` carries `quantity` and `unit`, so the same ingredient
  can appear in many cocktails at different measures.
- `ingredients` optionally references `syrups_and_preps`, so an ingredient that
  is made in-house links to its own recipe and shelf life.
- Foreign keys are declared throughout; `ON DELETE CASCADE` on the junction
  table keeps it consistent when a cocktail is removed.

Schema is in `Database/Tables.sql`, seed data in `Database/final data.sql`.

## API

| Method | Route | Returns |
|---|---|---|
| GET | `/api/cocktails` | First 20 cocktails for the home page |
| GET | `/api/cocktails/all?search=` | All cocktails, optionally filtered by name |
| GET | `/api/cocktails/:id` | One cocktail with ingredients and garnish |
| GET | `/api/spirits` | Alcoholic ingredients, excluding wines and bitters |
| GET | `/api/syrups` | House syrups and preparations |
| GET | `/api/stats/cocktails-by-spirit` | Cocktail count grouped by base spirit |

## Security

Every value that reaches the database goes through a **parameterised query**
(`$1`, `$2` placeholders passed as an array to `pg`), including the user-supplied
search term. No SQL is built by string concatenation with user input.

Database credentials live in `.env`, which is git-ignored. See `.env.example`.

## Running it locally

```bash
git clone https://github.com/NainCS/bartender-helper.git
cd bartender-helper
npm install

cp .env.example .env        # then fill in your Postgres details

psql -d your_database -f "Database/Tables.sql"
psql -d your_database -f "Database/final data.sql"

npm start                   # http://localhost:3000
```

## A note on the photography

The cocktail photographs used during development are third-party images and are
not mine to redistribute, so they are excluded from this repository. The app
falls back to a placeholder graphic wherever a photo is missing — everything
else works as normal.

## Known limitations

- No authentication; the app was designed to run on the bar's own network.
- No admin interface — cocktails are added through SQL rather than a form.
- Search matches on cocktail name only, not on ingredients.
