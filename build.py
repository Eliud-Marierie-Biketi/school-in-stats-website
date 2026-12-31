#!/usr/bin/env python
"""Render the School in Stats website to static files in dist/.

The pages are Django templates, and Django is used only as the template engine
at build time: the output is plain HTML, CSS, JS and images that GitHub Pages
(or any static host) serves as is.

    python build.py            # build for the live site (SITE_URL below)
    python build.py --local    # build for a preview at http://localhost:8000/
                               # then: python -m http.server -d dist 8000

The contact form posts to the School in Stats backend (API_URL), which stores
messages in its database; they appear in the backend's Django admin.
"""
import argparse
import hashlib
import os
import shutil
from pathlib import Path
from urllib.parse import urlsplit

import django
from django import forms
from django.conf import settings
from django.urls import path, reverse, set_script_prefix

import content

ROOT = Path(__file__).resolve().parent
DIST = ROOT / "dist"

# Public address of the site, without a trailing slash. Set SITE_URL to change
# it, e.g. when a custom domain is added.
SITE_URL = os.environ.get("SITE_URL", "https://eliud-marierie-biketi.github.io/school-in-stats-website")
# The School in Stats backend, which receives contact form messages.
API_URL = os.environ.get("API_URL", "https://school-in-stats-2-5950b007646b.herokuapp.com")

# (url name, path, template, sitemap priority)
PAGES = [
    ("home", "", "pages/home.html", "1.0"),
    ("about", "about/", "pages/about.html", "0.6"),
    ("contact", "contact/", "pages/contact.html", "0.6"),
    ("privacy", "privacy/", "pages/privacy.html", "0.3"),
    ("support", "support/", "pages/support.html", "0.4"),
]


def _page(request):  # Stand-in view: the URL patterns exist only for {% url %}.
    raise NotImplementedError


urlpatterns = [path(route, _page, name=name) for name, route, _, _ in PAGES]


class ContactForm(forms.Form):
    """Renders the contact form's fields. The backend validates submissions
    (website/forms.py in SchoolBackend), so keep the two in step."""

    ROLE_CHOICES = (
        ('', 'Prefer not to say'),
        ('class_teacher', 'Class teacher'),
        ('subject_teacher', 'Subject teacher'),
        ('hod', 'Head of department / academic coordinator'),
        ('administrator', 'School administrator / head teacher'),
        ('other', 'Other'),
    )

    name = forms.CharField(max_length=120, widget=forms.TextInput(attrs={'autocomplete': 'name'}))
    email = forms.EmailField(max_length=254, widget=forms.EmailInput(attrs={'autocomplete': 'email'}))
    organization = forms.CharField(required=False, max_length=160,
                                   widget=forms.TextInput(attrs={'autocomplete': 'organization'}))
    role = forms.ChoiceField(required=False, choices=ROLE_CHOICES)
    phone = forms.CharField(required=False, max_length=30,
                            widget=forms.TextInput(attrs={'autocomplete': 'tel', 'inputmode': 'tel'}))
    message = forms.CharField(max_length=4000, widget=forms.Textarea(attrs={'rows': 5}))
    # Honeypot: hidden from people, filled in by naive bots.
    website = forms.CharField(required=False, widget=forms.TextInput(attrs={
        'tabindex': '-1', 'autocomplete': 'off',
    }))
    # Signed timestamp from the backend, filled in by site.js.
    started = forms.CharField(required=False, widget=forms.HiddenInput)

    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        for name in ('name', 'email', 'organization', 'role', 'phone', 'message'):
            self.fields[name].widget.attrs['aria-describedby'] = f'id_{name}-error'


def setup_django(base_path):
    settings.configure(
        ROOT_URLCONF=__name__,
        STATIC_URL=f"{base_path}static/",
        TEMPLATES=[{
            "BACKEND": "django.template.backends.django.DjangoTemplates",
            "DIRS": [ROOT / "templates"],
        }],
        USE_I18N=False,
    )
    django.setup()
    set_script_prefix(base_path)


def asset_version():
    """Short hash of the CSS and JS, appended to their URLs to bust caches."""
    digest = hashlib.sha256()
    for rel in ("css/site.css", "js/site.js"):
        digest.update((ROOT / "static" / rel).read_bytes())
    return digest.hexdigest()[:10]


def write(rel_path, text):
    out = DIST / rel_path
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(text, encoding="utf-8", newline="\n")
    print(f"  {rel_path}")


def build(site_url):
    parts = urlsplit(site_url)
    origin = f"{parts.scheme}://{parts.netloc}"
    base_path = parts.path.rstrip("/") + "/"
    setup_django(base_path)

    from django.template.loader import render_to_string

    if DIST.exists():
        shutil.rmtree(DIST)
    shutil.copytree(ROOT / "static", DIST / "static")
    # Files served as is from the site root, such as search engine
    # verification files.
    shutil.copytree(ROOT / "public", DIST, dirs_exist_ok=True)

    common = {
        "site": content.SITE,
        "release": content.RELEASE,
        "app_links": content.APP_LINKS,
        "contact_email": content.CONTACT_EMAIL,
        "site_origin": origin,
        "site_root": origin + base_path,
        "asset_version": asset_version(),
    }
    page_context = {
        "home": {
            "trust_points": content.TRUST_POINTS,
            "manual_workflow": content.MANUAL_WORKFLOW,
            "how_it_works": content.HOW_IT_WORKS,
            "features": content.FEATURES,
            "cbc_levels": content.CBC_LEVELS,
            "for_teachers": content.FOR_TEACHERS,
            "for_schools": content.FOR_SCHOOLS,
            "trust": content.TRUST,
            "faq": content.FAQ,
        },
        "contact": {
            "form": ContactForm(),
            "contact_api": API_URL.rstrip("/") + "/api/website/contact/",
        },
    }

    print(f"Building {site_url} into {DIST}")
    for name, route, template, _ in PAGES:
        ctx = {**common, "canonical_url": origin + reverse(name), **page_context.get(name, {})}
        write(f"{route}index.html", render_to_string(template, ctx))
    # GitHub Pages serves 404.html for any missing path, so its links are absolute.
    write("404.html", render_to_string("pages/404.html", common))

    urls = "".join(
        f"<url><loc>{origin}{reverse(name)}</loc><priority>{priority}</priority></url>"
        for name, _, _, priority in PAGES
    )
    write("sitemap.xml", '<?xml version="1.0" encoding="UTF-8"?>'
          f'<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">{urls}</urlset>\n')
    # Crawlers read robots.txt only at the root of a host, so a site under a
    # sub-path (like a GitHub Pages project site) has none of its own.
    if base_path == "/":
        write("robots.txt", f"User-agent: *\nAllow: /\n\nSitemap: {origin}/sitemap.xml\n")
    (DIST / ".nojekyll").touch()


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--local", action="store_true", help="build for http://localhost:8000/")
    args = parser.parse_args()
    build("http://localhost:8000" if args.local else SITE_URL)
