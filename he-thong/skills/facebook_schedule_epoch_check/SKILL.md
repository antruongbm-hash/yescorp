# Facebook Schedule Epoch Check

## Compute the epoch in UTC

- Convert the intended local time to UTC before you compute the epoch.

- Run `date -u -d '2026-12-01 13:00' +%s` for a 20:00 Asia/Saigon target, because 20:00 ICT is 13:00 UTC on the same day.

- Never run `TZ='Asia/Saigon' date -d '2026-12-01 20:00' +%s` on this host, because it parses the time as UTC and shifts the epoch seven hours late.

- Use the current epoch plus the seconds difference when you need a time close to now.

## Schedule and verify by readback

- Pass the verified Unix seconds as `--scheduled-publish-time` to `/opt/hatch/bin/facebook-cli` when you create or publish the Page post.

- Read back the scheduled post and compare `scheduled_for.user_local` with the intended local time before you report the schedule as set.

- Reschedule the post when the readback time differs from the intended time, and do not report it set until a fresh readback matches.

- Keep the post ID and the readback time with the report so the schedule can be checked later.

## Report the schedule

- Report a post as scheduled only after the readback confirms the intended local time.

- Name the Page, the post ID and the confirmed local time in the report.

- State the readback time in the user timezone when the source provides it.

## Available connectors

- [Facebook](/opt/hatch/connectors/facebook_cli/CONNECTOR.md) for Page posts and scheduling with Unix seconds.

- Use `muse.connector_search` to find other connectors and `muse.skill_search` to find related skills.

- If nothing here fits, look on the web for a maintained API or MCP server and set it up with [Custom Connectors and MCPs](/opt/muse/skills/custom-connector-setup/SKILL.md), or build a custom connector.

## Alternatives for better results

- Schedule from a saved draft when the post needs review first, then publish the draft at the verified epoch.

- Check the Page insights best posting time when the intended time is flexible, then schedule inside the allowed window.
