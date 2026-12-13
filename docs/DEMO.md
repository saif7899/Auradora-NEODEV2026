# Audora: 3-minute demo

**The pitch:** swipe to discover underground artists, and one gesture puts the song in your real playlist. Back artists early with Auds, and see how your taste compares with your friends'.

The demo shows six things, in order: connect YouTube, a swipe landing in the real playlist, the algorithm reacting, investing Auds, taste match with friends, and the payoff on Profile (recap, net worth, an artist's banner).

## Which screen

Use the **deployed website** (Vercel). Either layout works with the same script:

- **Laptop** (window at least 1024px wide): sidebar, and arrow keys to swipe. Sign-in and the YouTube tab are easiest here.
- **Phone** (Android Chrome, mirrored): bottom bar, and touch gestures. "Open in YouTube" may jump to the YouTube app.

**Don't use the installed Android app for this script.** Google blocks sign-in inside apps, so it only runs in demo mode.

## Setup (just before going on)

1. In the same browser, sign in to **youtube.com** with the demo account. On a phone, sign the YouTube app into it too.
2. In Audora: Profile → **Reset demo** (bottom of the page). This clears the app and signs it out.
3. Turn the volume up. Leave the app open on **Discover**. The browser holds the sound until your first click or tap.

## Script

Follow the gestures exactly: the card order and match numbers depend on them.

| Time | Phone | Laptop | Screen shows | Say |
|---|---|---|---|---|
| 0:00 | Tap **Profile** (the music starts). **Connect Services** is at the top | Click the same | Connect Services | "Music discovery, one swipe at a time. First, I connect the service I already use." |
| 0:10 | **Sign in** → pick the demo account | Click | "Signed in as …" | "My real YouTube account." |
| 0:25 | Under Default playlist, type **Audora Demo** (add a number if that name is taken) → **+** → **Discover** | Click | "Swipe right adds to Audora Demo" | "A brand-new, empty playlist." |
| 0:40 | Swipe **right** on "Eight In The Morning" | **→** | "Adding to Audora Demo" with **Undo** for 4 seconds, then "Added to Audora Demo" with a **Day-1 Scout: NOSAM** badge | "One swipe." |
| 0:45 | Tap **Open in YouTube** on the message (it stays 8 seconds) | Click | The real playlist, with that song in it | "It's really there. And NOSAM is still small, so I'm a Day-1 Scout." |
| 1:00 | Go back to Audora. Tap **Algorithm Inspector** | Click | Weights: Electronic, Excited and NOSAM are up | "Nothing hidden: this is why you see each song." |
| 1:10 | Wait 3 seconds, then swipe **left** on "Relevant Future" | **←** | Energizing and Sudakra turn negative | "Not for me. It reacts immediately." |
| 1:20 | **Long-press** "Bear In Mind" | **↓** | "Saved for later"; Grixxly and Hip-Hop go up | "Not sure yet? Save it." |
| 1:25 | Close the Inspector, then swipe **up** on "So Alive" | **↑** | NOSAM's graph of real Audius plays, with Maya marked where they got in; **Invest Auds**, 10 to spend | "Real play counts from Audius: NOSAM just took off. Maya put in 1 Aud the month before, and it's worth 34 now. I get 10 a month to back artists." |
| 1:30 | **Invest 5**, then **Back** | Click | "Invested 5 Auds in NOSAM" | "Half of it on NOSAM. If they grow, so do my Auds." |
| 1:40 | Swipe **right** on "So Alive" | **→** | "Added to Audora Demo" | "And their song goes in the playlist." |
| 1:45 | Tap **Friends** | Click | Six friends with their banners and Auds, sorted by match. Maya is top, about 40% | "These percentages come from my swipes, live." |
| 1:55 | Scroll to **Priya** (near the bottom, about 2%). Tap 🔥, then **Swipe their music** | Click | "Swiping Priya's picks", "Wispy Whiskers" playing | "Priya and I have almost nothing in common. Let me hear what they like." |
| 2:10 | Swipe **right** on "Wispy Whiskers", then **Exit** | **→**, click | "Added to Audora Demo"; back to the main feed | "Turns out I like it." |
| 2:20 | Tap **Friends** | Click | **Priya is now first, about 45%** | "One swipe, and they're my closest match." |
| 2:30 | Tap **Profile** and scroll to **Your Auds** | Click | **Your Auds**: 10 now, 10 all-time, 5 in NOSAM. Recap below | "My taste as a card, and my stake in NOSAM." |
| 2:35 | Tap **Demo: skip a month** | Click | NOSAM "5 in, worth 8, +60%"; net worth 23 | "Fast-forward a month: NOSAM grew 60%, and so did my stake." |
| 2:45 | Scroll to the banners at the bottom, **Buy** "Paper Lanterns" (12 Auds), then scroll to the top | Click | The banner on the profile (scroll to Your Auds: net worth 11, all-time 23) | "I spend Auds on art made by artists, and that supports them." |
| 3:00 | Stop | | | "Audora: find them first." |

If there's time, refresh the YouTube tab to show all three songs, or open **Dex** under Friends: the friend whose investments went badly. Tap N.F.G. there to see Dex bought at the very top.

## Before the day

- [ ] Run the whole script with real sign-in, on the screen you'll present on. All three right swipes must say "Added to …". This also saves the video matches in that browser, even through "Reset demo", so later runs barely use the 100-searches-a-day limit.
- [ ] If a song says "Couldn't add it yet", tap **Choose video** and pick it (or paste its link). The app remembers, so it adds by itself from then on, even after "Reset demo".
- [ ] Check that "Open in YouTube" opens in the demo account. The playlist is private.
- [ ] Say "skip a month" is a demo control: the months it adds are simulated. The past months are real Audius plays (plays, not listeners).
- [ ] After the ten demo songs the feed continues with live songs from Audius. The script never gets that far.
- [ ] Record a backup video of a clean run.

## If something goes wrong

| Problem | What happens / what to do |
|---|---|
| Sign-in fails | The app stays in demo mode: skip the playlist name and YouTube steps. Swipes say "Added to Underground Finds" and appear under Profile → Added. |
| "Google sign-in expired" | Tap **Reconnect** on the message. It retries the song. |
| "YouTube daily quota is used up" | The app switches to demo mode by itself. Carry on. |
| "Couldn't add it yet" | Say "We never guess", tap **Choose video**, and pick it. Or move on: it waits under Profile → Added. |
| "Couldn't add it" | Move on. The song is listed under Profile → Added with a **Retry** button. |
| "Couldn't play … Skipping" | The app moves on by itself. Card order now differs from the script, so follow the screen. |
| Venue network is down | Play the backup video. |

## Don't do these on stage

- Don't tap **Undo** after a swipe: it takes the swipe back, and a right swipe then never reaches the playlist.
- Songs play in full from Audius. Tapping the card or the middle button pauses and resumes. If a stream hasn't started after 5 seconds, the app switches to the 30-second preview by itself.
- Don't tap **Demo: skip a month** before 2:35: the listener numbers and Auds would differ from the script.
