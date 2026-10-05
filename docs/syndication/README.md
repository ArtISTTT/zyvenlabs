# Syndication copies

Copies of articles for venues that accept republished text with a canonical link back
(PROMPT-04, section 5.1). Generated from the content module, never edited by hand:

```sh
npm run syndicate -- <slug>
```

Each file carries dev.to front matter with `canonical_url` and `published: false`. While the
article still has open `{verify}` notes, the file starts with a comment listing them: it is not
ready to post until that comment is gone. Resolve the notes in `content/articles/<slug>.ts` and
regenerate.

Republish 7 to 14 days after the article goes live on zyvenlabs.com, and record every placement in
`docs/placements.md`. Medium's import tool and Hashnode's `canonical` field take the same text.
LinkedIn gets a 300-word excerpt and a link, not the full text.

| Article                            | File                                        | Ready to post                                       |
| ---------------------------------- | ------------------------------------------- | --------------------------------------------------- |
| `vex-justification-which-one`      | `vex-justification-which-one.devto.md`      | After one check: open the EUR-Lex link in a browser |
| `does-this-cve-affect-my-firmware` | `does-this-cve-affect-my-firmware.devto.md` | After one check: open the EUR-Lex link in a browser |
