# Portfolio refinement checklist

| Phase | Delivered | Check |
| --- | --- | --- |
| 1. Attribution | Corrected the nine co-author trailers on the default branch and configured this checkout with the owner’s GitHub no-reply address. | Compare each replacement tree against its predecessor in the local backup. Verify the GitHub author on the newest commit. |
| 2. Identity | Preferred spelling, AG mark, dismissible opening, interactive system layers and eleven project sharing cards. | Preview both themes, reduce motion and tab through the three layers. |
| 3. Case studies | An engineering question and a code or validation reference on every case study, plus an earlier-work archive. | Review the [evidence guide](repository-guide.md). |
| 4. Playground | Five guided exercises with expanded view, Escape and shareable selection. Two larger simulations remain separate. | Share CPU scheduling, reopen the link and confirm selection. |
| 6. Architecture | Previous and next controls highlight one connection at a time. A small viewport centers both nodes. | Step through all five CityFix connections and reset. |
| 7. Documentation | Portfolio README, project evidence index, reproducibility instructions and decision records. | Check the linked public sources before changing a claim. |
| 8. Writing | Personal contributions in the CityFix, shell and deployment articles. | Compare the linked source, the article and the case study. |
| 9. Recruiters | Updated dates, current teaching, AWS validity, full scholarship, rank and three regenerated PDFs. | Print the recruiter summary on A4. Check each PDF against its public LaTeX source. |
| 11. Personal history | Teaching, scholarship, IEEE leadership, competition results and certificate previews. | Original portrait, event and teaching photos still require usable source files. |

## Maintenance

- Check the effective local author with `git var GIT_AUTHOR_IDENT` and committer with `git var GIT_COMMITTER_IDENT` before publishing. Local configuration and hooks do not transfer to fresh clones.
- Keep personal files outside the website source. The public CV source is [master-cv.tex](resume/master-cv.tex). Run `python scripts/build-resumes.py` with pdflatex installed to regenerate all three PDFs.
- Run `python scripts/social-cards.py` with fontTools, DejaVu Sans Bold and the installed Node dependencies to regenerate the outlined social card and project variants.
- Keep unpublished papers and their supporting details out of all public assets, search results, activity records and downloads.
