# NCP Diaspora Alliance Germany election rehearsal

This static English and Bangla preview uses fictional candidates, a sample voter roll count, and a sample invitation. It demonstrates an online ballot and a committee's review and publication workflow. Each open page keeps its own tally in memory. Refreshing or resetting starts a fresh rehearsal. The language preference lasts for the browser session.

GitHub Pages can serve the preview files. A live election would require a separately reviewed voting service to authenticate members and accept and protect ballots. Use fictional information in the preview.

## Review on GitHub Pages

Put the `election/` folder in the publishing source of a GitHub Pages preview repository. Keep the folder and asset paths together. For a project site, the preview path will be `/election/` under the repository's Pages URL, for example `https://ACCOUNT.github.io/REPOSITORY/election/`. A separate preview repository without a custom domain keeps this preview on the GitHub-hosted address.

## Review locally

Run the following command at the workspace root and open `http://localhost:8123/election/`.

```sh
python3 -m http.server 8123 --bind 127.0.0.1
```

## Walk through the rehearsal

1. Select **Try the demo ballot**, use the sample invitation, and choose a candidate.
2. Switch between **English** and **বাংলা** on the ballot or review screen. Confirm the selection and submit once.
3. Open **Committee workspace** in the same tab. Close demo voting, review the sample tally, and certify it.
4. Return to the election home and open the sample results. Use **Start from setup** in the committee workspace to try the opening step.
