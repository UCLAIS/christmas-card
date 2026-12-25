# UCL AI Society Christmas cards

A mobile card editor with eight winter scenes. Personalise the name, company, message and signature, then copy the recipient link or export an image, video, animated GIF or email draft.

## Run locally

From the repository root run `python3 -m http.server 8080` and open [the editor](http://localhost:8080/). No build or API keys are required. For live sharing, serve the repository root on an HTTPS static host. Links use the current host and path. A localhost link only works on your own device.

The editor opens through a private team link, which sets a flag in that browser. Ask the committee for the link. This only keeps casual visitors out, because the code is public. Recipient cards never need it.

After changing a script or stylesheet, run `sh stamp.sh`. It updates the version on each file link so browsers load the new copy.

## Check a change

1. Type a name with spaces and accents. Change design and preview the result.
2. Open the copied link in a new tab. Only the card and playback controls should appear. Try `?to=Sam` and `?card=1` as well.
3. Check PNG export and the first frame of the GIF. Keep the tab active during video recording. Browser support determines the available video formats. Some mail clients open EML files read-only. Insert the GIF inline in that case.

## Code and media

- `index.html` and `studio.html` share the editor layout. Keep both in sync. The second always opens in edit mode.
- `films.js` handles scene selection, URL state, playback, export and sharing. `films.css` controls the interface.
- `titles.js` draws the greeting on the preview and exports. `copy.js` supplies wording and `send.js` encodes GIFs and email drafts.
- Each scene key has a still and full video in `scenes/`, a preview video in `quick/` and a thumbnail and optional intro video in `reels/`. The films are rendered assets. Their original 3D production files are outside this project.

Names can appear in URLs and server logs. Anyone with the full link can see its contents. Avoid sensitive messages. Font licences are in the two OFL files. The society mark belongs to its owner.
