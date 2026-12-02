# yogeshmeka.com portfolio

A static site. No build step, no dependencies, no framework. `index.html` is at the
repository root, which is all Vercel needs.

```
index.html                 the whole page
assets/style.css
assets/app.js              strip loop, sticky header, chart lightbox
fonts/                     Instrument Sans, self-hosted (no Google Fonts request)
img/                       chart exports and portrait, all WebP
Yogesh_Meka_Resume.pdf
vercel.json                clean URLs and long cache on static assets
```

Total page weight is roughly 450 KB.

## Deploying to Vercel

1. Create a new GitHub repository, for example `portfolio`, and push these files to it
   so that `index.html` sits at the top level.
2. Go to vercel.com and sign in with GitHub.
3. Choose **Add New** then **Project**, and import that repository.
4. Leave every build setting on its default. Framework preset is **Other**, and both
   the build command and the output directory stay empty. Vercel serves the files as
   they are.
5. Choose **Deploy**. The site is live in under a minute at `your-project.vercel.app`.

Every later push to the default branch redeploys automatically.

## Pointing a custom domain at it

In the Vercel project, open **Settings** then **Domains**, add the domain, and copy the
DNS records Vercel shows into your registrar. A domain such as `yogeshmeka.com` on a CV
reads better than a `vercel.app` subdomain.

## Editing the content

Everything is in `index.html` as plain text. The charts are the real output of the
projects they sit beside, so if a notebook is rerun, re-export the figure and replace
the matching file in `img/`.
