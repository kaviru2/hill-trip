# hill-trip

A small PIN-locked trip page on GitHub Pages.

Live weather and road status is read from the `status` branch, written every 30 minutes by a scheduled checker.

Photo credits and licences are shown under each photo. Map data: OpenStreetMap contributors.

The PIN (`TRIP_PIN`) and content (`TRIP_DATA`, JSON) are GitHub Actions secrets. The build encrypts the content with a key derived from the PIN, so neither is in this repo in readable form.

A short PIN can still be guessed by someone determined, because the encrypted page is public. Keep sensitive details out of it.

To update: change the `TRIP_DATA` secret, then run the Deploy workflow.
