# Fit Machine: App Store listing (1.0)

American English. Character counts are exact (App Store Connect counts characters, not bytes).

## App name (max 30)
`Fit Machine` (11)

Alternates if it is taken (each is 30 or fewer):
- `Fit Machine: Outfit Maker` (25)
- `Fit Machine: Closet Stylist` (27)
- `Fit Machine Outfit Planner` (26)

## Subtitle (max 30)
`Outfits from your own closet` (28)

## Promotional text (max 170)
Snap your clothes, get outfits that actually work, and rate what you're wearing. Honest scores, a little roast, zero accounts. Everything stays on your phone.

(158)

## Description (max 4000)
(1940 characters)

```
Stop staring at a full closet with nothing to wear.

Fit Machine builds outfits from the clothes you actually own, scores every one, and tells you how to make it better. No guessing. No scrolling through other people's closets.

SNAP YOUR CLOTHES
Take a photo of a shirt, or one photo of a whole pile. Fit Machine splits it into separate items and removes the backgrounds right on your phone.

OUTFITS THAT WORK
Your outfit board puts together a real outfit from your real closet and gives it a Fit Score. Not feeling the shoes? Tap one piece, tap Suggest, and see how each swap changes the score. Or pick the piece yourself and get it scored. Belts get added when your pants have loops.

DRESS FOR THE MOMENT
Casual, work, church, date, wedding, funeral, formal, or make up your own occasion. Weather-aware, so you won't pick a sweater for a heat wave.

RATE MY FIT
Take a mirror photo of what you're wearing. Fit Machine matches it to your closet and gives it a score. If the score is bad, it roasts you: honest, clean, and always ending with the fix. Too much? Flip on "Go easy on me." Every check goes into your diary.

OUTFIT BATTLE
Two outfits. Pick the one you'd wear. The more you battle, the better it gets at your taste.

GLOW-UP
One tap and a good outfit gets better, with the reason why.

YOUR COLORS
Add an optional selfie and take the drape test to find the colors that flatter your complexion. Scores take it into account.

LAUNDRY DAY
Send pieces to the hamper and they stay out of your outfits. Hit Laundry Day when you're done and everything is fresh again.

PLAN THE WEEK
Line up outfits for the days ahead so Monday-you doesn't have to think.

PRIVATE BY DESIGN
Everything stays on your phone. No account. No ads. No tracking. Your photos are analyzed on your device, and the app works offline. Back up your closet whenever you like and save it wherever you choose.

Make your closet work harder. Get dressed in seconds.
```

## Keywords (max 100)
`wardrobe,stylist,fashion,clothes,organizer,laundry,weather,ootd,style,color,planner,mirror,roast` (96)

Words already in the name or subtitle (fit, machine, outfits, closet) are left out on purpose; Apple indexes them anyway. No spaces after commas.

## Categories
- Primary: Lifestyle
- Secondary: Utilities (matches IOS.md). Alternative: Entertainment, if you want the roast and battle to lead. Shopping is not a good fit since the app sells nothing.

## Age rating questionnaire
Every answer is None: no violence, sexual content, profanity or crude humor, horror, alcohol/tobacco/drugs, gambling, contests, medical content, or unrestricted web access; no user-generated content shared with others. The "roast" in Rate my fit is clean, good-natured humor about outfits (no profanity, no insults about bodies or people), so it does not count as mature or crude humor. Expected rating: 4+.

## App Privacy: Data Not Collected
Fit Machine does not collect data. The closet, outfits, ratings, settings and every photo (clothes, mirror checks, the optional selfie) are stored only on the device and analyzed on the device. There is no account, no analytics, no crash reporting, no ads and no third-party SDK, and the developer runs no server that could receive anything. The optional weather feature asks for location while the app is in use, rounds it to two decimals (about a mile), and the phone sends only that to the Open-Meteo weather service directly; it is not saved, not linked to the user, and the developer never receives it. Because the data is not collected by the developer and is not stored or linked to identity, "Data Not Collected" matches Apple's definition (see IOS.md for the optional, more cautious "Coarse Location, not linked, App Functionality" declaration if you prefer it).

Heads up for the privacy answers and the policy: index.html loads the display font (Bricolage Grotesque) from Google Fonts when the device is online, which exposes the device's IP address to Google. privacy.html already discloses this. Recommendation: self-host the font (bundle the woff2 and drop the googleapis/gstatic links and preconnects) so the app makes no third-party requests except the optional weather lookup, and update the Fonts section of privacy.html.

## URLs
- Support URL: https://github.com/beeinasuit/Outfits/issues
- Marketing URL: https://beeinasuit.github.io/Outfits/
- Privacy Policy URL: https://beeinasuit.github.io/Outfits/privacy.html

## App Review notes
Fit Machine is a private, fully offline wardrobe and outfit app. No account or login is needed, so there are no demo credentials.

Try it in 30 seconds:
1. Launch the app. On the first screen tap "Try with a sample closet".
2. On Today, tap Shuffle to build and score outfits. Tap a piece, then Suggest, to see swap scores.
3. Tap "Rate what I'm wearing" (Rate my fit) and choose any photo of a person in the photo library or camera. Follow the steps to a score. Wedding plus a graphic tee shows the roast; "Go easy on me" turns it off.

Why this is more than a website: it works fully offline from the bundled app; it uses the camera and photo library; photo cutouts, background removal, and color and skin analysis run on-device; it uses native haptics, status bar and splash integration; and it uses the iOS share sheet to save backups to Files or AirDrop. All data stays on the device. The only network request is the optional weather lookup (rounded coordinates to api.open-meteo.com) plus the display font from Google Fonts when online.

## What's New in 1.0
Hello, world! Fit Machine 1.0 is here: snap your clothes, get scored outfits from your real closet, swap one piece and see the score, rate what you're wearing (with an optional roast), battle outfits so it learns your taste, find colors that suit you, and keep laundry straight. Everything stays on your phone.

## Screenshots (6.9", 1320 x 2868)
`appstore/screenshots/`, regenerate with `node scripts/appstore-screenshots.mjs` (serve the repo on port 8765 first).
1. 01-outfits-from-your-closet: "Outfits from your real closet"
2. 02-rate-my-fit: "Bad fit? Get roasted."
3. 03-swap-one-piece: "Swap one piece. See the score."
4. 04-laundry-and-hamper: "Knows what's in the wash"
5. 05-outfit-battle: "Learns your taste"
6. 06-colors-that-suit-you: "Colors that suit you"
