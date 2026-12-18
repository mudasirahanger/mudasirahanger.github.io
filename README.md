# mudasirahanger.github.io

The personal site of Mudasir Mehraj: one page in a typewriter face, black and white with one chinar colour.

It's plain HTML, CSS and a little JavaScript, with no build step and no libraries, so GitHub Pages serves it as it is.

## Files

- `index.html` holds the whole page: hero, about, work, projects, toolkit and contact.
- `css/style.css` holds every style. The colours are at the top, in `:root`.
- `js/main.js` types the hero line, types each section heading once as it comes into view, closes the phone menu after a pick and runs the Pause button.
- `assets/chinar.svg` is the still chinar leaf drawing behind the hero, made in code with its outline and veins.
- `js/face.js` draws the portrait beside the name, and `assets/face-map.png` is the face it draws from: the head only, in grey, with the background cut away.
- `favicon.svg` is the tab icon and the logo beside the name in the header: a black "M" on a white tile, drawn as lines so it needs no font.
- `assets/og.jpg` is the picture shown when the link is shared.
- `404.html` is the page GitHub Pages shows for a missing address.

## Changing things

- **Typed phrases:** edit `PHRASES` near the top of `js/main.js`. Also update the hidden sentence next to `#word` in `index.html`, which is what screen readers announce.
- **Colours:** change `--chinar` and `--glow` in `css/style.css` to recolour the caret and glows. The leaf drawing has its colour inside `assets/chinar.svg`.
- **Skills band:** the two sliding rows under the hero are plain lists in `index.html` (`.ticker`). Each row lists its skills twice, and the second copy is hidden from screen readers so the loop joins up. Edit both copies the same way. Change `--t` on a row to make it faster or slower.
- **Marketplaces section:** `js/code.js` runs two effects inspired by laravel.com/php. A canvas band draws a chinar leaf out of the words php·laravel·opencart·envato·kashmir over a field of moving characters. Letters near the cursor glow and move apart, and a tap does the same on touch screens. Below it, a code panel types a PHP if / else, refactors it into a switch, and lights up the OpenCart, Envato or GitHub card that each case returns. Edit the code lines in `IFELSE` and `SWITCH` in that file, and the profile links on the cards in `index.html`.
- **Freelance:** client sites in a browser frame (`assets/client-*.webp`), with a phone view for KashmirNosh, Kashmir Exotics (a Shopify store) and FreeDevTools AI, and the Amar Singh Club web, desktop, App Store and Google Play links. The screenshots were taken in a clean browser with no sign-ins; retake them when the sites change.
- **Portrait:** the face beside the name is drawn in typewriter characters on a 3D head (`js/face.js`). With a mouse, hovering spins it once all the way round, then it turns to follow the pointer while the pointer is over it, and faces forward again when the pointer leaves. A tap spins it on touch screens. Pause and reduced motion keep it still, facing forward. To use another photo, replace `assets/face-map.png` with a small grey PNG of the face (about 64 × 88) whose background is transparent. The contrast curve is `smooth(.22, .8, l)` in `sample()`: raise both numbers for a darker drawing, lower them for a lighter one.
- **Hero leaf:** the chinar in the hero is a button. With a mouse, hovering turns it over to show mountains, the sun, a lake and a shikara, drawn inside the leaf's outline (inline SVG in `index.html`). A tap, or Enter or Space, turns it over and back. Pause stops the back side's motion, and with reduced motion the leaf turns over without animating.
- **Platform logos:** the row under Marketplaces is inline SVG in `index.html`. The rows are e-commerce and CMS, PHP and its frameworks, JavaScript and its frameworks, mobile development, caching and queues beside desktop development, AI coding tools, and other languages beside cloud. `.logos.three`, `.two` and `.one` set how many boxes a row has, and `.logo-pairs` puts two short rows side by side (they stack on phones, except `.singles`). The Shopify, WooCommerce, WordPress, PHP, Laravel, CodeIgniter, Symfony, JavaScript, Next.js, React, Flutter, Kotlin, Redis, RabbitMQ, Electron, .NET, GitHub Copilot, Claude and Python marks come from Simple Icons (simpleicons.org, CC0). Its later releases dropped the OpenAI and AWS marks, so those two come from releases 15.22 and 14.15. It has no separate React Native mark, so React Native uses the React logo. The logos themselves remain their owners' trademarks. Simple Icons has no OpenCart or Kiro logo, so OpenCart is a plain cart icon drawn for this site and Kiro is a typed "K" on a tile. On hover (and always on touch screens) each logo shows its real colours. Most fade into a full-colour copy in `assets/logos/`: those come from Devicon (devicon.dev, MIT; AWS from release 2.17, the rest from 2.18), trimmed to their visible shape, except Kiro's, which is kiro.dev's own icon. The rest take one brand colour from `--brand` on their `li`: OpenCart (#28c3ef, sampled from OpenCart's GitHub avatar), Shopify (#95bf47), WooCommerce (#7f54b3, from Devicon), WordPress (#21759b), Redis (#d82c20, from Devicon) and .NET (#512bd4). ChatGPT stays black, as OpenAI's logo is. `js/main.js` marks each colour copy `.ready` once it loads, so a missing file leaves the ink logo in place.
- **Profile links:** the OpenCart card and Contact button link to the OpenCart Marketplace profile, and the Envato card and button link to the CodeCanyon author profile.
- **Motion:** the typing, the portrait, the skills band, the character leaf and the code panel move, and the leaf and code only run while on screen. Hovering a row stops it. With "reduce motion" turned on in the system settings, the page shows the first phrase without typing and the skills sit still as a wrapped list. Otherwise the Pause button in the header stops both.

## Publish

1. Create a public repository named `mudasirahanger.github.io`.
2. Push the contents of this folder to its `main` branch.
3. Under Settings, then Pages, choose "Deploy from a branch", then `main` and `/ (root)`.

The site appears at https://mudasirahanger.github.io a minute or two later.
