# The covers, second time round

The rule: every cover gets its own colour, its own material and its own idea. Before making a new one, look at all the others side by side. If it could be mistaken for one of them, start again.

- Flat and handmade: `python3 flat.py`, then `node shot.js NAME` (leap second, Pirahã, butterflies, knitting, eel, blackboard).
- Painted with numbers: `python3 paint.py stone otzi oklo`. (`solar` is a spare: the telegraph story keeps its first cover, with HELLO in Morse code.)
- 3D, with Blender's `bpy`: `python three.py phone|jetty 2400 36 out.png` and `python day_paper.py 2400 36 out.png` (pulsar).
- Matches (Tunguska): `python matches.py 2400 40 out.png` in the same Blender.
- The head (kuru): `python3 head.py old.jpg out.jpg 4a1259 ffd9c2 d8ff3e`, from the black version in the history. The knitting in `flat.py` is a spare.
- The dog: `python3 delft.py old.jpg new.jpg`, from the red version in the history.

Save as a 2400 x 1500 jpg in `assets/covers/`, then `python3 tools/sizes.py`. The recipes for the same stories in `tools/covers.js` and `tools/covers3d/` are the first versions.
