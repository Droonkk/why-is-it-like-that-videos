# Daily Shorts run

Every evening: make 4 new Shorts and schedule them for the next day at 11 AM, 2 PM, 6 PM and 10 PM US Eastern on YouTube and TikTok through Taisly.

## 1. Get ready
- Work dir: `/home/user/shorts-channel`. If `render/engine.js` or the Kokoro model is missing (fresh machine), run `bash /home/user/why-is-it-like-that-videos/pipeline/setup.sh`.
- `git -C /home/user/why-is-it-like-that-videos pull` first.
- Next video number: one more than the highest number in `pipeline/topics-done.txt`.

## 2. Pick 4 topics
- "Why is it like that?" / little-known, surprising facts that are well documented. Mix science, history, animals, places, everyday things.
- Never repeat a topic in `topics-done.txt` (also skip time zones and weird borders, which were long videos).
- Avoid shaky or disputed claims; say "it's said" or "probably" when a story is a legend.

## 3. Make each video (same style as before)
- Page `render/<name>.html`, copied from a recent one (e.g. `marathon.html`): 1080x1920 canvas, `engine.js`, `LINES` of `[sentence, scene, opts]`, `KEYS`, `DRAW`, `boot()`. Optional `window.PRON` for tricky names.
- 13-14 lines, so the voice runs about 65-80 s (at least 60 s).
- Keep scene titles between y=200 and 420 and art above y=1180; captions sit below. Labels use dark outlines, so don't draw dark text on dark shapes.
- Preview: voice with `python3 tools/voice_kokoro.py <name>.html voice/<name>-voice af_heart 0.92`, then `VOICE=voice/<name>-voice node render.js <name>.html <scratch>/<name> --preview t1,t2,...` at each line's midpoint. Tile and look at the frames; fix overlaps.
- Render: `bash tools/make.sh <name> <NN-slug> <seed>` (music level 0.07). Check length >= 60 s and loudness about -14 LUFS.
- Write `videos/<NN-slug>.txt` (title, description, hashtags, pinned comment, settings), like the earlier ones.

## 4. Publish
- Copy the mp4 + txt into `why-is-it-like-that-videos/shorts/`, add the slugs to `pipeline/topics-done.txt`, commit, push to `main`.
- Check each raw link returns 200: `https://raw.githubusercontent.com/Droonkk/why-is-it-like-that-videos/main/shorts/<NN-slug>.mp4`
- Taisly: platforms YouTube `6b2c11c8d69864d2f6784ffa` and TikTok `6b2c127dd69864d2f6785bfc`.
  - description: one or two sentences + `#learning #fyp #shorts` + 3-4 topic tags + `#whyisitlikethat`
  - settings: `{"YouTube":{"title":"<title with emoji> #shorts","status":"public"},"TikTok":{"status":"PUBLIC_TO_EVERYONE","is_aigc":true}}`
  - scheduled: next day `T11:00`, `T14:00`, `T18:00`, `T22:00` with the Eastern offset (`-05:00` in winter, `-04:00` in summer)
  - `taisly_posts_validate`, then `taisly_posts_create` with `confirmed: true` (standing approval from the channel owner for this daily run). Save each historyId.
- Check `taisly_posts_list` first if a create call timed out; never post twice.

## 5. Report
One short message: the 4 titles, lengths and times, and anything that failed.
