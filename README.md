# Study Trail — website

Math and reading practice, behind a PIN.

```
index.html        Home page
css/theme.css     Shared colors + fonts (light and dark mode)
css/site.css      Home page styles
app/index.html    The app page (PIN screen + app)
app/pin.js        PIN screen logic
app/pin.css       PIN screen styles
app/app.js        The Study Trail app
app/app.css       App styles
```

## Run it locally

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000.

## Database (Supabase)

Each kid has their own 6-digit code, and each code has its own progress.

The setup files (`supabase/schema.sql`, then `supabase/002_kid_codes.sql`) are kept on the owner's
computer, not in this repository. Run them in Supabase: SQL Editor -> New query -> Run.
The website's URL + publishable key go in `app/cloud.js`.

Grown-up tools (run in the SQL Editor; they can't be called from the website):

```sql
select public.admin_add_kid('Name', '______');   -- add a kid with a new code
select public.admin_set_pin('Name', '______');   -- change a kid's code
select public.admin_unlock();                    -- clear a wrong-code lockout
select id, kid_id, saved_at, data->>'stars' as stars
  from public.progress_snapshots order by id desc;   -- list backups
select public.admin_restore_snapshot(42);        -- restore backup #42
```

The website never holds the codes or names: only the database can unlock the app.

## Roadmap

1. ~~Split the app into HTML / CSS / JS~~
2. ~~Home page~~
3. ~~PIN screen~~
4. ~~Supabase: database table, PIN check, wrong-guess limit~~
5. ~~Cloud-synced progress~~
6. Test on iPad + laptop
7. Git + GitHub Pages
8. Add Science
