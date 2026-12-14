# Third-party notices

The source code of Back of House is released under the [MIT License](LICENSE). The following
content is **not** covered by that license and remains under its own terms.

## Data

- **Food Establishment Inspections**, City of Boston, via
  [Analyze Boston](https://data.boston.gov/dataset/food-establishment-inspections).
  Licensed under the
  [Open Data Commons Public Domain Dedication and License (PDDL)](https://opendatacommons.org/licenses/pddl/).
  Severity scores, trajectories and plain-English descriptions are calculated by Back of House
  and are not official City of Boston ratings.

## Photographs

Resized and converted to WebP. Adapted images keep their original license.

| Image (`frontend/src/assets/photos/`) | Author                     | License      | Source                                                                                                           |
| ------------------------------------- | -------------------------- | ------------ | ---------------------------------------------------------------------------------------------------------------- |
| `hero-kitchen.webp`                   | Anthony O’Neil             | CC BY-SA 2.0 | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:In_the_kitchen_-_geograph.org.uk_-_8220900.jpg)      |
| `cooks-1930.webp`                     | Seattle Municipal Archives | CC BY 2.0    | [Wikimedia Commons](<https://commons.wikimedia.org/wiki/File:Cooks_in_kitchen,_1930_(20981103874).jpg>)          |
| `kitchen-pass.webp`                   | Anthony O’Neil             | CC BY-SA 2.0 | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Kitchen_service_-_geograph.org.uk_-_7608737.jpg)     |
| `plated-dish.webp`                    | Jeff Marquis               | CC BY 2.0    | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Restaurant_R%27Evolution,_New_Orleans_dish_2017.jpg) |
| `group-dinner.webp`                   | uberzombie                 | CC BY 2.0    | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Galatoire%27s_dinner_table_2009.jpg)                 |
| `set-tables.webp`                     | George Ho                  | CC BY-SA 4.0 | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Bistro_Nas_restaurant_one_dining_table_of_four.jpg)  |
| `hands-gnocchi.webp`                  | Allagash Brewing           | CC BY 2.0    | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Cooking_with_Allagash.jpg)                           |

## Fonts and marks

- **Fraunces** (headings) and **Inter** (body text), loaded from Google Fonts, are licensed
  under the [SIL Open Font License 1.1](https://openfontlicense.org/).

## Google ratings and reviews

When the server has a Places API key, each kitchen report shows the restaurant's Google rating
and recent reviews from Google Maps (Places API (New)). They are shown with Google's attribution
and each author's name, and are fetched fresh on every view; only the Google place ID is stored.
