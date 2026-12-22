# Media files

Drop the files here, then set that entry's `ready` to `true` in `assets/js/media-config.js`.
Until then the site shows "coming soon" and requests nothing.

| File | What | Spec |
|---|---|---|
| `sales-video.mp4` | Main video, opens over the page | Horizontal 16:9, 1920x1080, H.264 + AAC, under ~20 MB |
| `posters/sales-video.webp` | Cover image | 1600x900 webp |
| `sales-preview.mp4` | Optional: 4-6 silent seconds looping on the cover | 16:9, 960x540, no audio, under ~1.5 MB |
| `voice-note-1.m4a` ... `voice-note-4.m4a` | Voice notes | AAC, mono |

```
ffmpeg -i in.mov -vf scale=1920:-2 -c:v libx264 -crf 24 -preset slow -c:a aac -b:a 128k -movflags +faststart sales-video.mp4
```
