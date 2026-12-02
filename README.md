# Portfolio

Source for my personal site: [portfolio-yogesh-9211.vercel.app](https://portfolio-yogesh-9211.vercel.app)

I am a data analyst in the Dallas–Fort Worth metroplex. The site covers four
projects in full and five in brief, including one where the honest result was
that the model did not work.

## What is here

A static site. No framework, no build step, no dependencies. `index.html` sits at
the repository root, which is all Vercel needs.

```
index.html              home: hero, approach, selected work, experience
projects/               nine case studies, one page each
assets/style.css        the whole stylesheet
assets/app.js           strip loop, scroll reveals, counters, chart lightbox
fonts/                  Instrument Sans, self-hosted, no third-party request
img/                    chart exports and portrait, all WebP
Yogesh_Meka_Resume.pdf
vercel.json             clean URLs, long cache on static assets
```

Total page weight is about 450 KB.

## The charts are real

Every chart on the site is an actual export from the notebook in the project it
sits beside. Nothing is a stock image or a mock-up. The source repositories:

| Project | Repository |
| --- | --- |
| Company RAG assistant | [Company-RAG-demo-RAG-pipeline](https://github.com/yogeshmeka/Company-RAG-demo-RAG-pipeline) |
| Local multimodal RAG | [multimodal-rag-local](https://github.com/yogeshmeka/multimodal-rag-local) |
| Social media and mental health | [social-media-mental-health-prediction](https://github.com/yogeshmeka/social-media-mental-health-prediction) |
| Alzheimer's model post-mortem | [Alzheimer_s_Disease_and_Healthy_Aging_Project](https://github.com/yogeshmeka/Alzheimer_s_Disease_and_Healthy_Aging_Project) |
| World Happiness analysis | [World-Happiness-Analysis-Dashboard](https://github.com/yogeshmeka/World-Happiness-Analysis-Dashboard) |
| PedalProof | [PEDALProof-Bicycle_Accident_CloudStorage](https://github.com/yogeshmeka/PEDALProof-Bicycle_Accident_CloudStorage) |
| Fraud, gold and wine models | [TCR-ML-PROJECT](https://github.com/yogeshmeka/TCR-ML-PROJECT) |
| Hospital management database | [HospitalManagement-relational-database-project](https://github.com/yogeshmeka/HospitalManagement-relational-database-project) |
| Local LLaMA agent | [LLAMA-AI-Agent](https://github.com/yogeshmeka/LLAMA-AI-Agent) |

## Running it locally

The page self-hosts its font, and browsers block font loading over `file://`,
so open it through a server rather than double-clicking `index.html`:

```bash
python3 -m http.server 8000
```

Then visit `http://localhost:8000`.

## Deploying

Connected to Vercel. Any push to `main` redeploys automatically. There is nothing
to configure: no build command, no output directory, framework preset `Other`.

## Accessibility and performance

- Responsive from 320px to 1920px, verified at sixteen widths
- Every animation respects `prefers-reduced-motion`
- Visible keyboard focus, and the chart lightbox is keyboard operable
- Fonts and images self-hosted, so the page makes no third-party requests

## Contact

[yogeshmeka.99@gmail.com](mailto:yogeshmeka.99@gmail.com) ·
[LinkedIn](https://www.linkedin.com/in/yogeshmeka) ·
[GitHub](https://github.com/yogeshmeka)
