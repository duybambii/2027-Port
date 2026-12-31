# Jerry Nguyen's drive

An interactive 3D hard drive that works as a portfolio. Plain HTML, CSS and JavaScript: there is nothing to install or build.

## Run it on your computer

Open a terminal in this folder and run one of these, then visit the address it prints:

    npx serve
    python3 -m http.server 8000     # then open http://localhost:8000

Opening `index.html` by double-clicking will not work, because browsers block 3D textures loaded that way. After an edit, save and refresh the page.

## Which file does what

| File | What to change there |
| --- | --- |
| `content.js` | Nearly everything you would want to edit: projects, sections, screen colors, status corner, idle pictures, sticker facts |
| `index.html` | The home page text on the left (headline, About, Stack), page title and link preview text |
| `style.css` | Fonts, sizes, spacing and layout of the white page, hover cards and tick-mark menu |
| `drive.js` | The 3D drive and every interaction |
| `media/` | Pictures, videos and stickers |
| `three.min.js` | The 3D library, version 160. Leave it as it is |
| `favicon.svg`, `share.jpg` | Browser tab icon, and the picture shown when the link is shared |

## Common edits, all in `content.js`

- **Status corner:** `STATUS.now` is the line beside the time. Set `STATUS.open` to something like `'Open to summer roles'` and it replaces that line.
- **Hover cards:** set `HOVER_CARDS` to `false` to remove the black preview card and keep only the color change.
- **Section colors:** the `screen:'#...'` value on each entry in `FOLDERS`. The section's name takes this color on hover, and it fills the screen when the section opens. Use fairly deep colors, because the lettering on top is white.
- **Headline pictures:** in `index.html`, each `<span class="ph" data-p="jerry,coffee,grad">` is a part of the sentence that throws out pictures. `data-p` lists the three `.jpg` names from `media/`.
- **Cloud sticker:** shows the time and live weather for `PLACE` in `content.js`.
- **Logo:** `media/face.svg` is the face on the screen and on the sticker. Clicking either one on an open page goes home. `favicon.svg` is a copy for the browser tab.
- **Idle pictures:** the wall that drifts across the screen when nobody touches the drive. Put `.jpg` files in `media/` and list their names, without `.jpg`, in `WALL`.
- **Add a project:** copy an entry in `PROJECTS`. `src` is the name of its picture in `media/`. Add `video:1` if there is also an `.mp4` with the same name. The drive's screen fits six items per section.
- **Fill in a placeholder:** entries with `todo:'...'` show a dashed box. Replace `todo` with `text:['...']`, and add `url:'...'` and `cta:'...'` for a link button.
- **Sticker facts:** in `STICKERS`, `say` shows on hover and `under` shows after peeling. Words between asterisks are bold.

## Feel and motion, in `drive.js`

Search for these names:

- `FADE`: how long a screen color change takes, in milliseconds
- `napV+=`: how gently it falls asleep and wakes. Smaller numbers on that line are slower
- `tint(`: how the color spreads
- `function screen(`: everything written on the drive's screen, including text sizes
- `wallFS`: the tilt, speed and glass blur of the idle wall
- `function bow(`: how hard the galleries curve next to the drive. The blur there is `.melt` in `style.css`
- `napping=true`: how long before the drive goes to sleep (22 seconds on the home page, 60 on an open page)
- `REST`: the angle the drive rests at
- `function target(`: the size and position of the drive

## Put it on Vercel

1. In Vercel, choose **Add New > Project** and import this repository.
2. Press **Deploy**. `vercel.json` in the main folder already holds the settings.

After that, every push to the main branch updates the site.

To put it online without GitHub, run `npx vercel` in this folder and follow the prompts. Use `npx vercel --prod` for the live version.

Once you know the site's address, change `og:image` in `index.html` from `/share.jpg` to the full address, such as `https://your-site.com/share.jpg`. Some apps only show the preview picture with a full address.
