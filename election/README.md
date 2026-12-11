# NCP Diaspora Alliance Germany election demo

A static bilingual GitHub Pages demo. It shows the full voting journey with fictional data, from setup to the live count and final results.

## Try it

1. Open **Admin & observers**, switch to the demo super admin and select **Load sample setup**. To test importing, download the two sample PDFs and upload them separately. Add 3 to 5 distinct fictional observer addresses, one per line.
2. Check the setup and open voting. The default window is 30 minutes. The demo super admin can stop it early.
3. Go to the home page and select **Try voting**. Use **Use demo invitation** to fill the sample username and password, then sign in. Each invitation expires 10 minutes after voting opens or once redeemed. A voter already signed in may submit until voting closes.
4. Choose one candidate per position, agree to the notice, review your choices and submit. Change between **English** and **বাংলা** at any step. The receipt can open the next fictional invitation.
5. In the same tab, open **Live count** to see candidate totals. Close voting and publish sample results from the admin page. Switch to observer to check the read-only view.

Refreshing resets the demo. Voter and candidate lists, sample invitations, and counts stay only in the open tab. The only browser storage used is the language preference for that session. The demo does not collect real votes, send email, or retain any record pairing a voter with their choices. The disclosure shows how the proposed named email delivery would be explained to a voter. Actual sign-in, email, and delivery or retention controls require a private server-side service.

## PDF imports

Use text PDFs that follow the downloadable examples. Keep one row per person and repeat the same column header on each page. The importer supports PDFs up to 5 MiB, 40 pages and 1,000 data rows. Export from a spreadsheet as a PDF with selectable text. Scanned PDFs, password-protected PDFs and files with invalid or duplicate rows are rejected. Use only fictional information in the demo.

## Review locally

Run from the repository root, then open `http://localhost:8123/election/`.

```sh
python3 -m http.server 8123 --bind 127.0.0.1
```

The live page also has a direct URL at `/election/live/`. Follow the navigation in the same tab after voting to see its current demo count.
