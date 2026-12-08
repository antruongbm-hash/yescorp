# AI Media Pre-Delivery QC

## Lock the references before you generate

- List every approved face reference, canonical item reference and banned source in one written sheet before you generate anything.

- Keep one source of truth for each attribute, such as hair, clothing, an item, eye colour and setting, and name the exact reference file for each one.

- Treat any source that produced a wrong face or a wrong item as banned until the user approves it again, and never reuse it silently in a new scene.

- Write a short logic sheet for every multi beat chain before you generate it, stating the state of each character, vehicle and object in each beat.

## Check every frame against the references

- Compare each generated image and video frame side by side with its reference, and check the face, the canonical item, the clothing and the setting in the same pass.

- Check a canonical item at several timestamps in a moving clip, and fail the clip when the item changes shape, colour, lettering or size between those timestamps.

- Check every word rendered in frame letter by letter at magnification, and pay close attention to diacritics and similar letters that change meaning.

- Check that light, grain, scale, shadow and weather match between a character and the scene around that character, and fail any composite where the character looks pasted in.

- Check that text style, colour palette and typography stay consistent across the whole piece, and fail any title or effect that introduces a new colour wash or style.

## Check resolution and real context before delivery

- QUALITY GATE (house law, Founder 05/12/2026): before ANY image is delivered for posting or Page placement (post photo, avatar, cover, kit file), measure its true pixel dimensions and byte size and confirm they match the hires master: long edge at least ~3400px (round avatar frames: at least 1600px), and when the file is delivered via Drive, the Drive copy's size/md5 must equal the local master. Never deliver a light, preview or recompressed copy in place of the master. State the measured px + bytes in the delivery message; a delivery without those numbers has not passed QC.

- Record the native resolution of each source image before you upscale or post it, and name the long edge in pixels.

- Treat a plain pixel upscale as adding pixels without adding true detail, and do not present an upscaled file as higher quality than its source.

- When a native source is about 2 megapixels or its long edge is below about 3400 pixels, use AI super-resolution or regenerate at a higher native resolution, or tell the user the limit and leave the file as it is.

- Compare the setting in each generated image with real photos of the actual location, and fail any image whose setting does not match the real place.

- Read each dish caption against the photo itself, and write only the ingredients and items you can see in that photo, never a generic description of the dish.

- Fail a caption that names an ingredient the photo does not show, and correct the caption and every bait post and seed that copied it before delivery.

## Check AI declaration before posting to a Page

- Confirm the Page level AI label is enabled for the Page before you schedule AI KOL media on it and record the Page name and the check time.

- Attach the per post AI label through the Meta UI or the API hook when the auto posting path cannot attach it and do not count a caption line alone as a label.

- Add the standard caption line that states the image was created with AI when the house standard requires it and keep that line exact.

- Pilot exactly one post through the full labeling path and read back visible label evidence before you schedule in bulk.

- Pause AI video and Reel posting until the pilot verification passes and keep still image posting under the same gate.

- Fail the delivery when the Page label or the per post label or the visible evidence is missing and report which layer is missing.

## Check motion, text and sound together

- Verify that every scene presented as video contains real motion, and fail any still image or slow zoom that stands in for motion.

- Scan the whole timeline with a tool for black frames, freezes and unintended flashes, and list each finding with its timestamp instead of relying on watching by eye.

- Check subtitle timing by listening to the audio, and retime any cue that does not land on the spoken word it carries.

- Review multi beat chains side by side as one sequence, and fail the chain when a state, position or object changes without a cause between beats.

- Check that no source window is used twice and no scene repeats without a deliberate reason, using a table of source, start time and duration for the whole piece.

- Hold funny insert scenes long enough for the gag to land, and reserve fast cutting for musical build ups and drops.

## Check the voice track by waveform and by ear

- Inspect the waveform of the finished voice track before you approve it, and mark every false start, repeated phrase, silence gap and cut that lands mid phrase.

- Listen to the voice track amplified from start to finish, and never clear a repeated line from a transcript alone because a transcript can merge a false start and its retake into one clean block.

- Check every repeated spoken line on its own, and fail the cut when the same words appear twice, when a retake starts before the false start was removed, or when a silence gap sits inside a phrase.

- Check that no cut lands in the middle of a word or phrase, and move any cut that starts a phrase late or ends it early to a pause between phrases.

- Log a voice defect the user catches with its timestamp and the waveform shape that hid it, and check that shape first in the next voice delivery.

## Record the verdict honestly

- Have a checker who did not make the media run the checks, and let that checker block delivery when any check fails.

- Never post AI KOL media on the producer's own score alone, and post it only after an independent cross check against the character sheet and after the user approves it.

- Report a Page avatar or cover as set only when a screenshot shows the real photo on the Page, and treat a tool success notice or a post object as no proof on its own.

- When the browser shows placeholder images instead of real photos, stop placing Page photos in that environment and switch to another route, and never judge sharpness from a placeholder.

- Report only what you actually checked, naming the frames, timestamps and references you inspected, and never claim you watched a video you did not watch.

- Log every error the user catches with its timestamp and coordinates, add it to the mandatory checklist, and check that error class first in the next delivery.

- When the same error class appears three times, stop that stage and send it for deeper review instead of generating another version.

- Deliver the verdict as pass or fail with the failing checks listed, and do not present a failed piece as finished.

## Available connectors

- Use `muse.connector_search` to find other connectors and `muse.skill_search` to find related skills.

- If nothing here fits, look on the web for a maintained API or MCP server and set it up with [Custom Connectors and MCPs](/opt/muse/skills/custom-connector-setup/SKILL.md), or build a custom connector.

## Alternatives for better results

- Ask the user to approve a cheap trial of a key scene before you generate the expensive full version.

- Use the original footage the user supplied where it is stronger than a generated scene, and cut it to the music instead of generating a replacement.

- Present each new source to the user for approval as soon as it passes internal QC, and assemble approved sources into the edit right away instead of waiting for a complete set.
