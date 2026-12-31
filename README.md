# School in Stats website

The public website for School in Stats, served by GitHub Pages at
<https://eliud-marierie-biketi.github.io/school-in-stats-website/>.

It is a static site. The pages are Django templates that `build.py` renders to
plain HTML in `dist/`; Django is only needed to build, not to serve.

## Where things are

| Path | What it holds |
| --- | --- |
| `content.py` | Copy that changes most: store links, contact email, features, FAQ |
| `templates/pages/` | One template per page: home, about, contact, privacy, support, 404 |
| `templates/components/` | Shared pieces: navbar, footer, buttons, icons |
| `static/` | CSS, JavaScript and images |
| `public/` | Files served as is from the site root, e.g. the Google Search Console verification file |
| `build.py` | Renders everything into `dist/`, plus `sitemap.xml` |

## Preview locally

```sh
pip install -r requirements.txt
python build.py --local
python -m http.server -d dist 8000
```

Then open <http://localhost:8000/>.

## Deploy

Push to `main`. The **Deploy website** workflow (`.github/workflows/pages.yml`)
builds the site and publishes it to GitHub Pages in about a minute.

## Contact form

The contact page posts to the backend (`SchoolBackend` on Heroku) at
`/api/website/contact/`. The backend checks the message for spam, stores it,
and shows it in its Django admin under **Website > Contact messages**.

If you add or change a form field, change it in both places: `ContactForm` in
`build.py` here and `website/forms.py` in the backend.

## Moving to a custom domain

1. Add the domain in the repo's **Settings > Pages**.
2. Set `SITE_URL` in `build.py` (or as `env:` in the workflow) to the new address.
3. On Heroku, set `WEBSITE_URL` to the same address. The backend redirects the
   site's old addresses there.
