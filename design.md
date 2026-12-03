# Shortwave

Japanese-first Shorts-style viewing site. Native video instead of a third-party iframe. Awakest inspires the separate paste-a-direct-video-link and local-file workflow, not the visual design or a downloader integration.

- **Look:** near-black cinema surface (#101011), raised controls (#202022), off-white type (#f6f6f7), quiet text (#a1a1a9), coral-red action (#ff3f59), one-pixel neutral rules. Media supplies the color.
- **Type:** Poppins for Latin and Noto Sans JP for Japanese, with system fallbacks. Brand and clip title are bold; navigation and metadata are compact. Use tabular digits in utility readouts.
- **Desktop:** fixed-width left navigation with independent top and bottom groups. Main header with bright add-video action, then a centered 9:16 player with 18px corners and a narrow actions rail alongside. Up-next panel right, slim separator and thumbnail rows. Wide dark gutters and a small footer keyboard tip.
- **Mobile:** full-width immersive viewing area below compact brand header, with a bottom navigation bar. Tap to pause or play and swipe vertically to switch; desktop also supports wheel and arrow keys. Keep the add button and player controls available without overlays blocking navigation.
- **Components:** filled coral brand tile with a white play mark, dark pill selected nav, round control buttons, lightly tinted live-feed label, gradient player captions, keyboard hint chips, source list, and accessible modal for local or direct video playback.
- **Motion:** subtle clip transitions and feedback only, respects reduced motion. Autoplay muted; sound by user gesture. All sample videos carry a source link. No YouTube page downloads, no embed, no server-side fetching or uploads.

## YouTube mode

The curated feed now starts with public YouTube Shorts. Use the official YouTube embed, unmodified and without overlays. In this mode, place clip metadata, the original YouTube link, and the mobile swipe gesture region outside the iframe. Keep existing native playback available for direct HTTPS files and local media.
