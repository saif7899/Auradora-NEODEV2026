# Audora: 3-minute demo

**The pitch:** swipe to discover underground artists, and one gesture puts the song in your real playlist. Then see how your taste compares with your friends'.

The demo shows five things, in order: connect YouTube, a swipe landing in the real playlist, the algorithm reacting, taste match with friends, and the recap card.

## Which screen

Use the **deployed website** (Vercel). Either layout works with the same script:

- **Laptop** (window at least 1024px wide): sidebar, and arrow keys to swipe. Sign-in and the YouTube tab are easiest here.
- **Phone** (Android Chrome, mirrored): bottom bar, and touch gestures. "Open in YouTube" may jump to the YouTube app.

**Don't use the installed Android app for this script.** Google blocks sign-in inside apps, so it only runs in demo mode.

## Setup (just before going on)

1. In the same browser, sign in to **youtube.com** with the demo account. On a phone, sign the YouTube app into it too.
2. In Audora: Profile → **Reset demo** (bottom of the page). This clears the app and signs it out.
3. Turn the volume up. Leave the "Start listening" screen showing.

## Script

Follow the gestures exactly: the card order and match numbers depend on them.

| Time | Phone | Laptop | Screen shows | Say |
|---|---|---|---|---|
| 0:00 | Tap **Start listening**, then **Profile** | Click the same | Recap card (empty so far) and Connect Services | "Music discovery, one swipe at a time. First, I connect the service I already use." |
| 0:10 | **Sign in** → pick the demo account | Click | "Signed in as …" | "My real YouTube account." |
| 0:25 | Under Default playlist, type **Audora Demo** (add a number if that name is taken) → **+** → **Discover** | Click | "Swipe right adds to Audora Demo" | "A brand-new, empty playlist." |
| 0:40 | Swipe **right** on "Eight In The Morning" | **→** | "Adding…", then "Added to Audora Demo" with a **Day-1 Scout: NOSAM** badge | "One swipe." |
| 0:45 | Tap **Open in YouTube** on the message (it stays 8 seconds) | Click | The real playlist, with that song in it | "It's really there. And NOSAM has 4,200 listeners, so I'm a Day-1 Scout." |
| 1:00 | Go back to Audora. Tap **Algorithm Inspector** | Click | Weights: Electronic, Excited and NOSAM are up | "Nothing hidden: this is why you see each song." |
| 1:10 | Wait 3 seconds, then swipe **left** on "Relevant Future" | **←** | Energizing and Sudakra turn negative | "Not for me. It reacts immediately." |
| 1:20 | **Long-press** "Bear In Mind" | **↓** | "Saved for later"; Grixxly and Hip-Hop go up | "Not sure yet? Save it." |
| 1:30 | Swipe **right** on "So Alive", then close the Inspector | **→**, click | "Added to Audora Demo"; NOSAM climbs again | "Another NOSAM track." |
| 1:40 | Tap **Friends** | Click | Five friends, sorted by match. Maya is top, about 40% | "These percentages come from my swipes, live." |
| 1:50 | Scroll to **Priya** (near the bottom, about 2%). Tap 🔥, then **Swipe their music** | Click | "Swiping Priya's picks", "Wispy Whiskers" playing | "Priya and I have almost nothing in common. Let me hear what they like." |
| 2:05 | Swipe **right** on "Wispy Whiskers", then **Exit** | **→**, click | "Added to Audora Demo"; back to the main feed | "Turns out I like it." |
| 2:15 | Tap **Friends** | Click | **Priya is now first, about 45%** | "One swipe, and they're my closest match." |
| 2:30 | Tap **Profile** | Click | Weekly Recap: Lo-Fi, Electronic, Hip-Hop; NOSAM on top; 1 Day-1 Scout | "My taste, as a card." |
| 2:40 | Tap **Share**, then close the share sheet | Click | Share sheet (or "Recap copied") | "Ready for the group chat." |
| 2:50 | Stop | | | "Audora: find them first." |

If there's time, refresh the YouTube tab to show all three songs.

## Before the day

- [ ] Run the whole script with real sign-in, on the screen you'll present on. All three right swipes must say "Added to …". This also saves the video matches in that browser, even through "Reset demo", so later runs barely use the 100-searches-a-day limit.
- [ ] If a song says "Couldn't add it", change the script. Don't hope it works on stage.
- [ ] Check that "Open in YouTube" opens in the demo account. The playlist is private.
- [ ] Record a backup video of a clean run.

## If something goes wrong

| Problem | What happens / what to do |
|---|---|
| Sign-in fails | The app stays in demo mode: skip the playlist name and YouTube steps. Swipes say "Added to Underground Finds" and appear under Profile → Added. |
| "Google sign-in expired" | Tap **Reconnect** on the message. It retries the song. |
| "YouTube daily quota is used up" | The app switches to demo mode by itself. Carry on. |
| "Couldn't add it" | Say "We never add the wrong song" and move on. The song is listed under Profile → Added with a **Retry** button. |
| "Couldn't play … Skipping" | The app moves on by itself. Card order now differs from the script, so follow the screen. |
| Venue network is down | Play the backup video. |

## Don't do these on stage

- Don't tap a card or the ▶ button: they play the full Audius track, not the preview.
- Don't swipe up (or press ↑): the artist page still shows a merch strip from the old plan.
- Don't open Home or Search: there's nothing there yet.
