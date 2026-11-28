Metro Wake-Up Alarm

A simple web app that helps commuters avoid missing their metro station when they fall asleep during the ride.

Problem
Tired commuters often doze off in the metro and miss their stop.

Solution
The user selects a boarding station and an exit station. The app calculates the travel time from the number of stops in between, starts a countdown, and alerts the user before arrival.

Features
- Station selection with dropdowns (currently the Noida Aqua Line)
- Automatic travel time calculation (stops × 2 minutes)
- Live countdown timer
- Early warning 2 stations before arrival
- Alarm sound and vibration on arrival
- Screen Wake Lock to keep the screen on during the journey
- Accuracy maintained using the system clock instead of a plain timer

Tech Stack
- HTML, CSS, JavaScript
- Web Audio API, Vibration API, Screen Wake Lock API

How to Run
1. Download or clone this repository.
2. Open `metro-alarm.html` in any modern browser (works on mobile too).
3. Select your stations and press **Start Journey**.

Limitations
- Supports only one metro line for now.
- Uses an estimated 2 minutes between stations, not real train schedules.
- The alarm may not fire if the phone is locked or the browser is closed.

Future Improvements
- Support multiple lines and interchanges (shortest path with Dijkstra)
- Real timetable data (Delhi Metro GTFS)
- "Next station" progress display
- GPS-based tracking for elevated sections
- Installable PWA with push notifications