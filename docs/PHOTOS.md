# Photographs

Save files to `src/assets/photos/` with these exact names. JPG or PNG, as large as the source allows.

Real photos of finished La Petite pools replace these as they arrive.

## Style line

Add this to the end of every prompt if you are generating images:

> Shot on 1970 Kodachrome transparency film, medium format, noon sun, hard clean shadows, saturated turquoise and warm skin tones, fine grain, candid and unposed, midcentury limestone house, live oaks and agave, no text, no logos

## Shot list

| File | Shape | Prompt |
|---|---|---|
| `hero-day` | 3:2 landscape | Wide view across a small rectangular plunge pool standing partly above ground, about 10 by 16 feet, set in pale limestone paving behind a low flat-roofed midcentury house. Blue and white striped parasol and two white loungers on the right. A woman in a wide straw hat and yellow caftan seen from behind at the pool edge. Pool fills the lower half. Calm open sky and wall at upper left with room for a headline. |
| `hero-night` | 3:2 landscape | Edit of `hero-day`, same camera and framing, late blue dusk, pool lit from within, warm lamps inside the house, nobody in frame. |
| `hero-portrait` | 4:5 portrait | Same scene as `hero-day` framed tall for a phone. Pool in the lower half, parasol above right, open sky at the top. |
| `lunch` | 3:2 landscape | Long lunch beside a small pool, four stylish friends in their fifties and sixties around a white table, half-finished plates, a jug of lemonade, citrus, one person laughing with her head turned away. |
| `dog` | 4:5 portrait | A dachshund asleep on a striped towel at the edge of a small turquoise pool. |
| `overhead` | 1:1 square | Straight down from a drone: small rectangular plunge pool, one striped parasol, one lounger, limestone paving with grass joints. |
| `tile` | 4:5 portrait | Close view of a pool waterline, hand-glazed blue tile meeting pale limestone coping, rippling light. |
| `side-yard` | 4:5 portrait | A narrow plunge pool fitted into a slim side yard between a white wall and a live oak, deep shade and one blade of sun. |
| `still` | 3:2 landscape | Tortoiseshell sunglasses, a paperback and a sweating glass of lemonade on a blue and white towel beside turquoise water. |

## If the folder is empty

Use free-license photographs from Unsplash or Pexels that match the shot list. Record the photographer, page URL and license for each in `docs/CREDITS.md`. Crop and grade them as one set so they look like one roll of film. Never use Slim Aarons, Getty or Pinterest images.

## Water mask

`hero-day-mask.png` and `hero-portrait-mask.png`: white where there is water, black everywhere else, with a soft 4 px edge. Exclude anything overlapping the water. Trace it by eye from the final photo.
