# JimatMakan

**Cheap food on the UMS campus, open right now, and what the Food Bank has today.**

🔗 **Live demo:** https://miuooy.github.io/jimatmakan/

> ⚠️ **Sample data only.** All cafes, prices, opening hours, walking times and Food Bank stock in this demo are made up. They are not real information about Universiti Malaysia Sabah (UMS) or its cafes.

---

## The problem

Many UMS undergraduates living in the residential colleges get by on about **RM10 a day** for food. Today, finding an affordable meal means asking friends or group chats, walking from cafe to cafe, or skipping meals and eating instant noodles. Students often don't know what the campus Food Bank has until they check its social media.

## What JimatMakan does

The goal: **in under 10 seconds**, show a student the meals they can afford that are **open right now** and **near where they are**. If they can't afford anything, show what the **Food Bank** has today.

1. **Two quick choices on one screen:** your budget for this meal (RM3, RM5, RM8, RM10 or your own amount) and where you are now (FKI, FKJ, FPEP, FSSA, FSSK, the Library, Kolej Tun Mustapha, Kolej Tun Fuad or Kolej Tun Pengiran Ahmad Raffae). The app remembers your last choice on your device.
2. **Meals you can afford:** meals at or under your budget, from cafes that are open now, nearest first. Each meal shows the price, cafe, walking minutes and a **Menu Rahmah** tag where it applies.
   - A meal only appears if its cafe will still be open when you get there.
   - If a cafe closes within 30 minutes of when you'd arrive, the meal says **Closes soon**.
   - If nothing fits your budget, the app says so, shows the cheapest open meal and links to the Food Bank.
   - If no cafe is open at all, it tells you which cafe opens next.
3. **Meal and cafe details:** the cafe's opening hours for the week, how far it is to walk, and its other meals within your budget.
4. **Food Bank today:** items and quantities (with a "Running low" label), the pickup place and pickup times. **Reserve a pack** shows a pickup code on screen. This is a sample only: no name or matric number is asked for, and nothing is sent anywhere.
5. **Spent today:** tap **"I ate this"** to add a meal's price and see how much is left of a RM10 day. It has Undo and resets at midnight Malaysia time.

All open/closed times use **Malaysia time (UTC+8)**, whatever time zone the phone is set to. They include breaks such as Friday prayers (12:15pm to 2:45pm in the sample data).

## Design principles

- **Mobile first**, and it also works on a laptop.
- **Simple English.** A first-time user should understand it without explanation.
- **Big tap targets** (at least 44px) and **good contrast** (at least 4.5:1 for text).
- **No dead ends:** every screen has a way back, and the phone's own Back button works.
- **Privacy:** no login and no personal data. Only your choices (budget, place, today's spending, a sample pickup code) are saved, in your browser's `localStorage` on your own device.

## Built with

Plain **HTML, CSS and JavaScript** in just three files:

| File | What's in it |
|---|---|
| `index.html` | The page structure for all screens |
| `style.css` | The look, mobile first with a layout for laptops |
| `app.js` | The sample data, Malaysia-time opening logic, screens and saved choices |

There's no framework, build step, backend, API keys or payments, so it can be hosted free on GitHub Pages.

## Run it yourself

1. Download or clone this repository:
   ```bash
   git clone https://github.com/Miuooy/jimatmakan.git
   ```
2. Open `index.html` in any web browser. That's it: no install needed.

## Try different times of day

Add `?time=` to the address to pretend it's another day or time (Malaysia time). A yellow banner shows when a test time is on, with a link back to the real time.

| Try this | What you'll see |
|---|---|
| `?time=tue-12:30#results` | Lunchtime on a weekday: lots of cafes open |
| `?time=fri-13:00#results` | Friday prayer time: no cafe open, so it shows which opens next |
| `?time=23:30#results` | Late night: only college cafes and the night stall |
| `?time=sat-10:00#foodbank` | Weekend: Food Bank closed, next open Monday |

Example: https://miuooy.github.io/jimatmakan/?time=fri-13:00#results

## Change the sample data

All the data is in the **`SAMPLE DATA — edit freely`** section at the top of `app.js`:

- `PLACES`: the places you can choose on campus
- `WALK_TABLE`: walking minutes between places (estimates; the table must be the same in both directions)
- `CAFES`: cafes and their opening hours (24-hour `"HH:MM"`; write closing after midnight as e.g. `"25:00"` for 1am)
- `MEALS`: meal names, prices and the `rahmah: true` tag
- `FOOD_BANK`: pickup place, hours, what's in a pack, and the items in stock

If something is mistyped (for example a meal pointing to a cafe that doesn't exist), a message explaining the problem appears in the browser console (press F12).

## Limitations and ideas for the future

- The data is **hard-coded sample data**. A real version would need cafes and the Food Bank to keep prices, hours and stock up to date.
- Walking times are **estimates**, not measured routes.
- The Food Bank reservation is **for show only**. A real one would need the Food Bank to receive and check the codes.
- Possible next steps: real data from cafe operators and the Food Bank, Bahasa Malaysia language support, and dietary tags (e.g. vegetarian).

---

Made for UMS students who want to *jimat* (save) on *makan* (food). 🍛
