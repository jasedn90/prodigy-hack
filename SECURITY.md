# Security Notes

This repository contains browser console scripts that run inside a logged-in Prodigy
session. That means every script here executes with the full privileges of your account,
including access to your `JWT_TOKEN` in `localStorage`/`sessionStorage`.

## Read before pasting anything into your console

- Code you paste into the console of a logged-in site can read your session token and
  send it anywhere. Never paste a script you cannot read and understand.
- Most files in this repository are shipped as minified/obfuscated one-liners. Obfuscated
  code cannot be reviewed, and a future commit could add token exfiltration without any
  reviewer noticing. Prefer plain, readable source for anything that touches
  `JWT_TOKEN` or the Prodigy API.
- Scripts that write your character back to the API can destroy your save data if the
  request fails. Those scripts now verify the HTTP response and the shape of the data
  before saving, and abort with a message instead of writing garbage.

## Reporting

Report suspected malicious code or a script that leaks credentials by opening an issue.
Do not include your `JWT_TOKEN` or any other credential in an issue.

## Known risks that are inherent to this project

- The scripts call `https://api.prodigygame.com` with your own bearer token. No other
  network destination is used by any script in this repository.
- `Player/Spam Effects On People.js` sends unsolicited socket messages to other players.
  It affects people other than you and can be used for harassment.
- Using these scripts is likely a violation of Prodigy's terms of service and can get
  your account banned.
