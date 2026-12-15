# Orbit

A lightweight community chat prototype built with plain HTML, CSS, and JavaScript. No build step or dependencies are required.

Open `index.html` in a browser to try it. Messages, reactions, and channels are stored in that browser's local storage.

## Using in Mimo

This project uses standard HTML, CSS, and JavaScript with no packages or build tools. In Mimo, create a web project and put `index.html`, `styles.css`, and `app.js` in the matching HTML, CSS, and JavaScript editors. If Mimo uses separate editors that automatically combine the code, omit the `<link rel="stylesheet" href="styles.css">` and `<script src="app.js" defer></script>` lines from the HTML editor. Media capture may be restricted inside an embedded preview; use a secure browser preview (HTTPS or localhost) for camera and screen sharing.

The camera and screen-share buttons use your browser's media permission prompts and show a local preview only. They require a browser that supports media capture and a secure context (HTTPS or localhost); nothing is sent to another user.

## Developer mode

Select **Dev mode** and enter `8126` to open the local diagnostics panel. This passcode is hard-coded in `app.js` for this prototype. It is not authentication or a security feature; do not use it to protect sensitive tools or data.

## AI helper

The AI helper is a local preview with built-in answers for common app questions. It does not connect to an AI model or send prompts to a service.

## License

This project is available under the MIT License; see `LICENSE`.
