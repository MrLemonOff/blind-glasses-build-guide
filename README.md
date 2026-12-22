<p align="center">
  <img src="docs/logo.svg" alt="Blind glasses logo" width="96" height="96">
</p>

<h1 align="center">Blind glasses build guide</h1>

<p align="center">
  <b>Build smart glasses that warn blind people about obstacles.</b><br>
  A 3D guide that shows every wire, part, solder point and click as its own animation.<br>
  Never built electronics before? Press Play and copy what the hand does.
</p>

<p align="center">
  <a href="https://mrlemonoff.github.io/blind-glasses-build-guide/"><img alt="Open the guide" src="https://img.shields.io/badge/open%20the%20guide-live-FFCB2E?style=for-the-badge&labelColor=161616"></a>
</p>

<p align="center">
  <a href="LICENSE"><img alt="License: MIT" src="https://img.shields.io/badge/license-MIT-2F6BDC"></a>
  <img alt="Board: XIAO ESP32S3 Sense" src="https://img.shields.io/badge/board-XIAO%20ESP32S3%20Sense-2A7043">
  <img alt="Arduino C++" src="https://img.shields.io/badge/code-Arduino%20C%2B%2B-00818A">
  <img alt="3D with three.js" src="https://img.shields.io/badge/3D-three.js-555">
  <img alt="Nothing to install" src="https://img.shields.io/badge/install-nothing-8B5CF6">
  <img alt="The glasses work without internet" src="https://img.shields.io/badge/glasses-work%20offline-D9480F">
</p>

<p align="center">
  <a href="#quick-start">Quick start</a> &middot;
  <a href="#how-the-glasses-work">How it works</a> &middot;
  <a href="#what-the-buzzes-mean">Buzzes</a> &middot;
  <a href="#features">Features</a> &middot;
  <a href="#screenshots">Screenshots</a> &middot;
  <a href="#parts">Parts</a> &middot;
  <a href="#wiring">Wiring</a> &middot;
  <a href="#programs">Programs</a> &middot;
  <a href="#safety">Safety</a> &middot;
  <a href="#faq">FAQ</a>
</p>

<p align="center">
  <a href="https://mrlemonoff.github.io/blind-glasses-build-guide/#step-rails"><img src="docs/screenshots/wiring.gif" alt="A 3D hand pushes a red and a black wire into the breadboard, then a transistor and a resistor, one move at a time" width="760"></a><br>
  <sub>One wire, one end, one hole at a time. This is the real guide, not a video.</sub>
</p>

---

## At a glance

| | | | |
|:---:|:---:|:---:|:---:|
| **54**<br>steps | **466**<br>animations | **101**<br>links, each one shown | **28 + 7**<br>parts and tools |
| **3**<br>sensors | **2**<br>vibration motors | **6 + 1**<br>test programs and the final one | **1**<br>camera |
| **0**<br>things to install | **0**<br>accounts | **0**<br>servers | **No**<br>phone or internet to warn you |

## What is this?

Two things in one place:

- **The glasses.** Sensors on the front look for walls, people, glass doors and things at head height. A small motor on each side of the head buzzes: left, right, or both for straight ahead. The closer it is, the faster the buzz.
- **The guide.** A web page that teaches you to build them from zero. It does not say "connect the sensor". It shows a hand that takes the black wire, pushes one end on GND, then pushes the other end in the blue line.

### Why this guide?

| | Typical electronics tutorial | This guide |
|---|---|---|
| Wiring | One photo full of wires | One animation for each end of each wire |
| Where does it go? | "Connect to GND" | The exact hole, with a ring around it |
| Arduino app | "Install the board" | A moving mouse shows every click |
| Soldering | "Solder everything" | Every group of points, seen from under the board |
| Is it right? | You find out at the end | A test after every part |
| Your progress | In your head | Ticks for parts and steps, saved in your browser |

## Quick start

**Online:** open **[mrlemonoff.github.io/blind-glasses-build-guide](https://mrlemonoff.github.io/blind-glasses-build-guide/)**. It works on a phone, a tablet and a computer.

**On your Windows computer:** [download the project](https://github.com/MrLemonOff/blind-glasses-build-guide/archive/refs/heads/main.zip), extract it, and double-click `open-guide.bat`.

**On any system:**

```bash
git clone https://github.com/MrLemonOff/blind-glasses-build-guide.git
```

Then open `guide/index.html` in your browser. There is no build step and no server.

> Nothing moves? Your system has animations switched off. Press the big blue **Play the animation** button once.

## How the glasses work

```mermaid
flowchart LR
  A["Distance sensor<br>left, middle, right"] --> X
  B["Ultrasonic sensor<br>finds glass"] --> X
  C["Motion sensor<br>is the head tilted?"] --> X
  D["Talk and SOS buttons"] --> X
  X(["XIAO ESP32S3<br>on the glasses"]) --> L["Left motor"]
  X --> R["Right motor"]
  X --> F["2 LEDs"]
  X --> P["Camera photo page<br>on its own Wi-Fi"]
```

The warning part runs only on the glasses. No phone, no internet and no AI are needed for it. If the distance sensor stops working, the glasses tell you with a special buzz, because silence must never mean "safe".

## What the buzzes mean

| You feel | It means |
|---|---|
| **Slow buzz** | Something is closer than 2 m on that side. Both sides = straight ahead. |
| **Fast buzz** | Closer than 1 m. |
| **Buzz without stopping** | Closer than 0.5 m. |
| **Small tick every 2 seconds** | You stand still in front of something. |
| **3 quick buzzes, again and again** | The distance sensor is not working. Do not trust the glasses. |
| **1 long buzz at the start** | Ready. |
| **1 long buzz each minute** | The battery is low. |

| Button | Press | What happens |
|---|---|---|
| **Talk** (round) | Short | Battery level: 4 buzzes = full, 1 = almost empty |
| **Talk** (round) | Hold 3 seconds | Camera Wi-Fi on or off |
| **SOS** (square) | Hold 3 seconds | The light flashes S-O-S. Hold again to stop. |

## Features

| &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; | Feature | What you get |
|---|---|---|
| <img src="docs/icons/play.svg" width="22"> | **Move by move** | 466 animations with Play, Back, Next and Slow. Click any line in the list to jump to it. |
| <img src="docs/icons/box.svg" width="22"> | **Parts box** | A 3D tray with everything you need. Tick a part and it turns from a ghost into the real thing. Copy a shopping list of what is missing. |
| <img src="docs/icons/link.svg" width="22"> | **All links** | Under every step: all connections of this part, in the right order. Press Show to see one. |
| <img src="docs/icons/window.svg" width="22"> | **Arduino clicks** | A drawing of the app with a moving mouse, from the first install to Done uploading. |
| <img src="docs/icons/iron.svg" width="22"> | **Soldering** | The same circuit again on a small board, seen from the top and from under. |
| <img src="docs/icons/code.svg" width="22"> | **Code inside the build** | You reach a program exactly when you need it, inside its step: what it does, its pins, what you can change, and a Copy button. |
| <img src="docs/icons/check.svg" width="22"> | **Tests** | After every module, then a real life part: walls, glass doors, sun, heat, daily use. |
| <img src="docs/icons/phone.svg" width="22"> | **Any screen** | Phone, tablet and computer. Light and dark. Turn and zoom the 3D scene with a finger or a mouse. |

<table>
  <tr>
    <td width="50%"><img src="docs/screenshots/arduino.gif" alt="A mouse opens the File menu, makes a new sketch, pastes the program and chooses the port"><p align="center">Every click in the Arduino app</p></td>
    <td width="50%"><img src="docs/screenshots/solder.gif" alt="A soldering iron connects a blue wire under the board, then a multimeter checks two points"><p align="center">Solder, then check with the multimeter</p></td>
  </tr>
</table>

## Screenshots

<table>
  <tr>
    <td width="50%"><a href="https://mrlemonoff.github.io/blind-glasses-build-guide/#parts"><img src="docs/screenshots/parts.png" alt="3D tray with all parts and a checklist"></a><p align="center">Collect the parts</p></td>
    <td width="50%"><a href="https://mrlemonoff.github.io/blind-glasses-build-guide/#step-imu"><img src="docs/screenshots/build.png" alt="A hand pushes a black wire on the GND pin of the motion sensor"></a><p align="center">Connect the motion sensor</p></td>
  </tr>
  <tr>
    <td><a href="https://mrlemonoff.github.io/blind-glasses-build-guide/#step-us"><img src="docs/screenshots/links.png" alt="The ultrasonic sensor and the list of all links of this part"></a><p align="center">All links of a part, under the step</p></td>
    <td><a href="https://mrlemonoff.github.io/blind-glasses-build-guide/#step-buzztest"><img src="docs/screenshots/code.png" alt="The step that tests the motors, with its program and a Copy button"></a><p align="center">The program is inside the step</p></td>
  </tr>
  <tr>
    <td><a href="https://mrlemonoff.github.io/blind-glasses-build-guide/#step-pleft"><img src="docs/screenshots/solder.png" alt="Soldering a blue wire from D12 to B12 under the board"></a><p align="center">Solder the final board</p></td>
    <td><a href="https://mrlemonoff.github.io/blind-glasses-build-guide/#step-wfront"><img src="docs/screenshots/glasses.png" alt="The board and the sensors on the glasses, on a model head"></a><p align="center">Put it on the glasses</p></td>
  </tr>
  <tr>
    <td><a href="https://mrlemonoff.github.io/blind-glasses-build-guide/#step-buttons"><img src="docs/screenshots/build-dark.png" alt="Connecting the buttons in the dark theme"></a><p align="center">Dark theme</p></td>
    <td><a href="https://mrlemonoff.github.io/blind-glasses-build-guide/#step-computer"><img src="docs/screenshots/arduino.png" alt="Installing the esp32 boards in the Arduino app"></a><p align="center">Set up Arduino</p></td>
  </tr>
  <tr>
    <td colspan="2" align="center"><img src="docs/screenshots/phone.png" alt="The guide on a phone" width="260"><p align="center">On a phone, next to your breadboard</p></td>
  </tr>
</table>

## The build

| | Module | What you do |
|:---:|---|---|
| 1 | **Get ready** | Set up Arduino, learn how a breadboard works |
| 2 | **Brain** | Antenna, camera, XIAO, power lines, first blink |
| 3 | **Vibration** | Left and right motor |
| 4 | **Sensors** | Distance, motion, ultrasonic |
| 5 | **Light and buttons** | LEDs, Talk, SOS |
| 6 | **Battery** | Safety rules, switch, battery meter |
| 7 | **Camera** | See a photo on your phone |
| 8 | **Link everything** | The final program, tested on the desk |
| 9 | **Final board** | Small, strong, soldered |
| 10 | **Put it on** | Mount it on the glasses |
| 11 | **Real life tests** | Until it really works |

## Parts

The [parts page](https://mrlemonoff.github.io/blind-glasses-build-guide/#parts) has the full list with buying tips. The main ones:

| Part | Its job |
|---|---|
| XIAO ESP32S3 Sense | The small computer on the glasses |
| VL53L8CX | Distance sensor. Knows if something is left, middle or right |
| US-100 | Ultrasonic sensor. Finds glass doors and works in bright sun |
| LSM6DSOX | Motion sensor. Knows when you look down |
| OV5640 autofocus camera | Sharp photos, also of text |
| 2 coin vibration motors, 3 V | The warning, left and right |
| 3 transistors 2N2222, 2 diodes 1N5819 | Switch the motors and the light safely |
| LiPo battery 3.7 V, 1000 mAh, with protection | Power, behind the head |

## Wiring

| XIAO pin | Goes to |
|:---:|---|
| **D0** | Battery meter, between two 220k resistors |
| **D1** | Left motor, through a transistor |
| **D2** | 2 LEDs, through a transistor |
| **D3** | Right motor, through a transistor |
| **D4** (SDA) | Distance sensor and motion sensor |
| **D5** (SCL) | Distance sensor and motion sensor |
| **D6** | Ultrasonic Trig |
| **D7** | Ultrasonic Echo |
| **D8** | Talk button |
| **D9** | SOS button |

Every hole and every wire is in the [build steps](https://mrlemonoff.github.io/blind-glasses-build-guide/#step-rails) and in [`guide/wiring.js`](guide/wiring.js).

## Programs

| Program | What it does |
|---|---|
| [`test1_blink`](code/test1_blink) | Is the XIAO alive? |
| [`test2_motors`](code/test2_motors) | Left buzz, right buzz, both |
| [`test3_sensors`](code/test3_sensors) | Shows the numbers of all three sensors |
| [`test4_buttons_light`](code/test4_buttons_light) | Talk = light on, SOS = flash |
| [`test5_battery`](code/test5_battery) | Shows the battery voltage |
| [`test6_camera`](code/test6_camera) | A photo on your phone, no app needed |
| [`glasses`](code/glasses) | The final program. Everything together |

Each program is inside the step where you need it, so you never leave the build. You need the Arduino IDE with **esp32 by Espressif Systems 3.3.13** (not 4.x), and the libraries **STM32duino VL53L8CX** and **OV5640 Auto Focus for ESP32 Camera**. The guide shows how to install them, click by click.

### You can change

| In `glasses.ino` | Meaning |
|---|---|
| `FAR_MM`, `NEAR_MM`, `STOP_MM` | Where the slow, fast and non-stop buzz begin, in mm |
| `SWAP_LEFT_RIGHT` | Set it to `true` if the wrong side buzzes |
| `POWER` | Motor strength. 180 = 70%. **Never higher:** the motors are 3 V |
| `LOW_BATTERY` | Below this voltage you get the low battery buzz |

In `camera_page.h`, change `WIFI_PASS` to your own password before you upload. Who knows it can see your photos.

## Safety

- **The glasses do not replace the white cane or the guide dog.** They can miss stairs and holes that go down.
- They never tell you that a street is safe to cross.
- Only the distance sensor has an alarm. If the ultrasonic or the motion sensor breaks, nothing tells you, so do the daily test in the guide before you go out.
- Never bend, cut or pierce the battery. Do not wear the glasses while they charge.
- First test at home with a second person, then outside.

> **Status:** the wiring plan was checked by a script (no short circuits, no missing wires). The programs and the circuit have **not been tried on real parts yet**. Do every test in the guide before you go on. Did you build it? Open an issue and tell what happened.

## Later

The hardware is ready for more, without a rebuild: a phone app, reading text aloud, describing a scene, a headset, SOS messages to family, fall detection. The whole idea is on the [plan board](blindglasses-plan-v2.png). The board is the first idea, so where it is different (for example the transistor type), the guide is right.

## FAQ

**Do I need to know electronics?**
No. The guide starts with what a breadboard is.

**Do I need to solder?**
A little for the cables, and more for the final board. All of it is animated.

**Does it send my photos or data anywhere?**
No. The glasses have their own Wi-Fi, and only a phone with your password can open the photo page. The guide saves your ticks only in your browser.

**Can I use it offline?**
Yes. Download the project and open `guide/index.html`.

**Which browser?**
A current Chrome, Edge, Firefox or Safari. Without 3D you still see all steps, links and programs as text.

## For developers

Plain HTML, CSS and JavaScript with [three.js](https://threejs.org). No framework and no build step.

```
index.html            opens the guide
open-guide.bat        opens the guide on Windows
guide/
  index.html          page and styles
  steps.js            parts, steps and texts
  wiring.js           every hole and every wire
  moves.js            every single animation, in order
  kits.js             cables, soldering, battery scenes
  models.js           3D models of all parts
  scene.js            3D stage
  play.js             animation player
  screen.js           Arduino app and phone drawings
  app.js              parts, build steps, programs, ticks
  code.js             copy of the programs, shown in the page
code/                 programs for the XIAO
docs/                 pictures
```

## License

[MIT](LICENSE). Made by [LMN](https://github.com/MrLemonOff). Third-party software: [THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md).
