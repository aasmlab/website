# AASML Proud Moment

The poster (1080 x 1350, for Facebook, Instagram and LinkedIn) and the wide picture (1200 x 630, for link
previews) and the medal alone (for the website) come from one design, `poster.html`. The lines behind the medal are the potential flow around a
cylinder, coloured by speed.

For someone else:

1. Put their photo here as a PNG with the background removed.
2. In `poster.html`, change `PERSON`: `photo`, the names, `rim` (the line engraved on the medal),
   `award`, `say` and `who`. `crop` is the circle taken from the photo: its centre `x`, `y` and radius `r`, in the
   photo's pixels.
3. In Git Bash on Windows, run `sh design/proud-moment/render.sh`. The pictures appear in `out/`, at
   twice the size for sharpness. `out/` is not kept in the repository.
4. Post `out/poster.png`. For the website, add a News item of kind Proud Moment with the
   poster, and the medal under Medal picture.
