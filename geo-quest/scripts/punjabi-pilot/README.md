Punjabi voice pilot (2026-12-19): 30 texts (names, everyday Punjabi, scripture lines) through four voices:
indic-tiny-tts-punjabi (female, male; CC BY 4.0), AI4Bharat IndicF5 (MIT, Punjabi prompt from its repo), and Meta MMS as the old-voice control.
`build_site.py` shuffles the voices per text into a blind listening page; `key.json` says which voice sat in which slot (slot 1 = first entry),
so ratings pasted back from the page can be decoded. Models are downloaded into a scratch folder, not the repo. IndicF5 on this sandbox's CPU: about 75 s per text.
