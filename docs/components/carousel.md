---
id: carousel
title: Carousel
category: component
importNames:
  - DSCarousel
package: "@stihl-design-system/components"
keywords:
  - carousel
  - slider
  - slideshow
  - gallery
figmaFile: Core Components
figmaProject: 02. Core Components
figmaFileKey: qXldpLO6gxHJNLdcXIPxYt
figmaNodeId: 26075:11524
figmaVersion: "2434361655463016404"
figmaVersionLabel: Components published
figmaVersionCreatedAt: 2026-12-18T15:48:28Z
syncedAt: 2026-12-18T15:57:17.893Z
sourceUrl: https://www.figma.com/design/qXldpLO6gxHJNLdcXIPxYt?node-id=26075-11524
---

# Carousel

## Carousel

**Definition:**

- A carousel is an interactive UI pattern that sequentially displays multiple pieces of content

**Characteristics**

- Displays content sequentially within a viewport
- Supports user-controlled navigation
- One or multiple items visible depending on the variant
- Provides multiple navigation methods depending on device and configuration
- Supports touch and keyboard interaction

The Carousel is available in two variants:

**Single-Item Carousel – Variant**

- One item visible per page
- Storytelling & media focused

**Multi-Item Carousel – Variant**

- Multiple items visible per page
- Browsing & discovery focused

**When to use**

**Single-Item Carousel – Variant → Storytelling / Promotion** When content is to be presented sequentially.

- Stage / Hero content
- Banners
- Image / media carousel
- Marketing messages
   - Campaigns
   - Promotions

**Multi-Item Carousel – Variant → Content Browsing** When users are supposed to browse through several similar pieces of content.

- Content teasers
   - Article lists
- Product lists
- Recommendations
- Related content
- Feature overviews / Tools

- Limited Space: When the layout area is limited, but multiple pieces of content exist. (Mobile interfaces, cards within a container)

**When not to use**

- Critical information
- Primary conversion elements
- Comparable content (use Grid/List)
- Image galleries (see Related patterns)

![Carousel](carousel/carousel-60750-43799.png)

_Figure: Two variants of a Carousel component: Single-Item Carousel and Multi-Item Carousel. The Single-Item Carousel shows one item per page and is used for storytelling and media-focused content, while the Multi-Item Carousel shows multiple items per page and is used for browsing and discovery. The figure includes different breakpoints labeled XL, L, M, and S, indicating responsive design layouts for various screen sizes. The Single-Item Carousel examples show navigation controls and scrollmarker positions both outside and inside the carousel. The Multi-Item Carousel examples illustrate how multiple items are displayed at different breakpoints..._

![Carousel](carousel/carousel-60750-43802.png)

_Figure: Building elements overview of the Carousel. The Navigation control (round previous and next buttons) is shown in Filled and Inverse variants, the latter on a black background, in the states enabled, hover/pressed, focus, disabled and disabled focus. The Scrollmarker is shown for fewer than 6 and more than 6 items in Ghost, Filled and Inverse styles, including shifted positions with smaller overflow dots, followed by Scrollmarker element tables for Standard Dot (enabled, hover, active, active hover, active focus) and Overflow Dot (enabled, focus) on light and dark backgrounds. Below, Single item building blocks show purple Placeholder Items with navigation controls and Scrollmarker placed below or overlaid on the item, plus two-item layouts with the Scrollmarker below or overlaid._

### Further guidelines

[Storybook documentation](https://release-1-0-0-rc-52--63440bbb95889041542a5ba3.chromatic.com/?path=/docs/components-carousel--documentation)

### Related components and patterns

**Gallery** A gallery is a layout pattern for the structured presentation of multiple visual elements (e.g., images or videos) where all content is visible and directly accessible at the same time – in contrast to a carousel, which displays content sequentially.

### Related elements

[Product Card](https://www.figma.com/design/qXldpLO6gxHJNLdcXIPxYt?node-id=57309-25979)

[Round Button](https://www.figma.com/design/qXldpLO6gxHJNLdcXIPxYt?node-id=168-4016)

### Out of scope

- Autoplay
- Infinite carousel
- Vertical carousel
- Gallery pattern

### Contribute

Contribute to improving this component by sharing your feedback, asking questions, or suggesting features [here](https://www.figma.com/design/lLmw7PfIdKjFG4uT3B2Hyj/Onboarding-%F0%9F%93%96?node-id=446-868&t=zKmRu4kAkxMeRDmK-4).

## Touchscreen Device Considerations

Carousels should remain easy to use across touch-enabled devices and support intuitive, gesture-based navigation. Touch interactions should feel natural, responsive, and never interfere with the user’s ability to browse content.

### Primary Interaction

**Swipe gestures** are the primary navigation method on touch devices and should provide a smooth, direct, and predictable browsing experience.

Users should be able to interrupt, reverse, or continue swipe gestures at any time without unexpected behavior.

![Primary Interaction](carousel/primary-interaction-61435-1861.png)

_Figure: A mobile phone frame showing a single-item Carousel with one purple Placeholder Item and a Scrollmarker of three dots below it, the first one active. A hand icon beside the item with an arrow pointing left illustrates a horizontal swipe gesture as the primary interaction on touch devices._

### Secondary Navigation

Secondary navigation methods improve discoverability and provide alternative ways to navigate through the Carousel.

**Tap Zones**

- Provide an alternative navigation method for touch interaction.
- Navigate to the previous or next page depending on the activated zone.
- Complement swipe gestures rather than replace them.

**Scrollmarker**

- Indicate the user’s current position within the Carousel.
- Allow direct navigation to a specific page.
- Improve discoverability by making additional content visible.

![Secondary Navigation](carousel/secondary-navigation-62581-20534.png)

_Figure: Two mobile phone frames of a single-item Carousel with a Placeholder Item. Under the heading Tap Zones, narrow darker strips on the left and right edges of the item mark the tap areas, and a tapping hand on the right strip indicates navigation to the next page. Under the heading Scrollmarker, a tapping hand on the second dot of the three-dot Scrollmarker below the item indicates direct navigation to that page._

### Touch Experience

#### Large Touch Targets

Interactive elements such as tap zones and Scrollmarkers should provide sufficiently large touch targets to support comfortable and accurate interaction. The visible size of an element may be smaller than its interactive touch target.

![Large Touch Targets](carousel/large-touch-targets-62581-20508.png)

_Figure: Two mobile phone frames of a single-item Carousel with a Placeholder Item, each with a three-dot Scrollmarker below. Under the heading Tap Zones, the darker strips on the left and right edge of the item are each 48px wide, as measured on the left strip. Under the heading Scrollmarker, the interactive area around a dot is 24px wide, although the visible dot is smaller._

#### Clear Navigation Feedback

Users should always be able to understand:

- Their current position
- Wether additional content is available
- How to navigate

This can be achieved through Scrollmarkers and Peek.

![Clear Navigation Feedback](carousel/clear-navigation-feedback-62581-20768.png)

_Figure: Two mobile phone frames comparing navigation feedback. Under the heading Only Scrollmarker, a single Placeholder Item fills the width with a three-dot Scrollmarker below, the first dot active. Under the heading Peek + Scrollmarker, Placeholder Item 1 is narrower so that the edge of the next item peeks in at the right side, with the same three-dot Scrollmarker below._

#### Avoid gesture conflicts

Horizontal swipe interactions should not interfere with vertical page scrolling. Users should always be able to continue scrolling the page naturally.

![Avoid gesture conflicts](carousel/avoid-gesture-conflicts-62581-20794.png)

_Figure: A mobile phone frame showing a single-item Carousel with a Placeholder Item and a three-dot Scrollmarker. To the right a hand icon with a left-pointing arrow shows a horizontal swipe, and to the left of the phone purple double-headed arrows cross in both horizontal and vertical directions, indicating that horizontal swipe must not interfere with vertical page scrolling._

#### No Hover States

Hover interactions are not available on touch devices.

Ensure that all essential information and actions remain accessible without hover.

> This section describes general touchscreen design principles. Detailed guidance on layouts, responsive behavior, component behavior, motion, and accessibility is documented in the corresponding sections throughout this documentation.

## Formatting and Construction 1/4

### Anatomy

The Carousel consists of two variants: Single-Item and Multi-Item. Both share the same foundational elements but differ in layout, content, and interaction patterns.

#### Single-Item Variant

**Usage:** one item at the center

**Desktop**

1. **Container**
1. **Viewport**
1. **Track**
   1. **one item visible**
   1. **n items hidden** (1-4 items recommended)
1. **Navigation Controls**
   1. **Previous**
   1. **Next**
1. **Scrollmarker**

See [Element Details – Shared Elements](https://www.figma.com/design/qXldpLO6gxHJNLdcXIPxYt?node-id=61435-1965) for a detailed description of each element.

![Single-Item Variant](carousel/single-item-variant-60833-7849.png)

_Figure: Anatomy of the Single-Item Variant on desktop in a browser window showing Item 1 with a dashed purple outline, with Item 2 (hidden) and further items continuing to the right outside the window. Callout 1 marks the Container and 2 the Viewport, both at the top left corner of the outline. Callout 3 marks the Track, with 3a the one visible item and 3b the hidden items. Callouts 4a and 4b mark the Previous control (left, disabled) and the Next control (right, enabled) at the sides of the item, and callout 5 marks the Scrollmarker of three dots below._

**Mobile**

1. **Container**
1. **Viewport**
1. **Track**
   1. **one item visible**
   1. **n items hidden** (1-4 items recommended)
1. **Scrollmarker**
1. **Tap zones** (for touch devices)
   1. **Previous**
   1. **Next**

See [Element Details – Shared Elements](https://www.figma.com/design/qXldpLO6gxHJNLdcXIPxYt?node-id=61435-1965) for a detailed description of each element.

![Single-Item Variant](carousel/single-item-variant-62581-18823.png)

_Figure: Anatomy of the Single-Item Variant on mobile in a phone frame showing Item 1 with a dashed purple outline, with Item 2 (hidden) and Item 3 (hidden) continuing to the right outside the phone. Callout 1 marks the Container and 2 the Viewport, callout 3 marks the Track, with 3a the one visible item and 3b the hidden items. Callout 4 marks the Scrollmarker of three dots below the item. Callouts 5a and 5b mark the darker Tap zones at the left and right edges of the item, Previous and Next._

#### Multi-Item Variant

**Usage:** multiple items can be viewed simultaneously

**Desktop**

1. **Container**
1. **Viewport**
1. **Track**
   1. **n items visible** (2-4 items recommended)
   1. **n items hidden** (depending on amount of items in the viewport. Users should not need more than 1–2 rotations to see all items.)
1. **Navigation Controls** (touch devices optional, desktop recommended)
   1. **Previous**
   1. **Next**
1. **Scrollmarker**

See [Element Details – Shared Elements](https://www.figma.com/design/qXldpLO6gxHJNLdcXIPxYt?node-id=61435-1965) for a detailed description of each element.

![Multi-Item Variant](carousel/multi-item-variant-62039-21422.png)

_Figure: Anatomy of the Multi-Item Variant on desktop in a browser window showing Item 1 to Item 4 side by side inside a dashed purple outline, with Item 5 (hidden) to Item 9 (hidden) continuing to the right outside the window. Callout 1 marks the Container and 2 the Viewport at the top left corner, callout 3 marks the Track, with 3a the visible items and 3b the hidden items. Callouts 4a and 4b mark the Previous control (left, disabled) and the Next control (right, enabled) at the sides, and callout 5 marks the Scrollmarker below._

**Mobile**

1. **Container**
1. **Viewport**
1. **Track**
   1. **n items visible** (2-4 items recommended)
   1. **n items hidden** (depending on amount of items in the viewport. Users should not need more than 1–2 rotations to see all items.)
   1. **Peek** (optional, touch devices recommended)
1. **Tap zones** (touch devices recommended)
   1. **Previous**
   1. **Next**
1. **Scrollmarker**

See [Element Details – Shared Elements](https://www.figma.com/design/qXldpLO6gxHJNLdcXIPxYt?node-id=61435-1965) for a detailed description of each element.

![Multi-Item Variant](carousel/multi-item-variant-62581-18965.png)

_Figure: Anatomy of the Multi-Item Variant on mobile in a phone frame showing Item 1 with a narrow strip of the next item peeking in at the right edge of the viewport, followed by Item 2 (hidden) to Item 5 (hidden) outside the phone. Callout 1 marks the Container and 2 the Viewport, callout 3 marks the Track, with 3a the visible items and 3b the hidden items. Callouts 4a and 4b mark the darker Tap zones at the left and right edges, Previous and Next, and callout 5 marks the Scrollmarker of dots below, whose last dot is smaller as an overflow dot._

## Content and Assets 1/2

### Single-Item Variant

The Single-Item Carousel is designed to present one primary piece of content per page. It supports rich, visually engaging content while keeping the user’s attention focused on a single message.

#### Item content

The Item supports rich and flexible content. It may contain:

- Images
- Media
- Content blocks
- Complex layouts

![Item content](carousel/item-content-61435-1726.png)

_Figure: A single-item Carousel on desktop whose item combines a content block and an image. On the left, a light grey block holds the headline "Win a Trip to Canada, Range Rover, and More!", the text "As a thank you for registering your products, we're giving you the chance to win incredible prizes!" and a dark button "Participate now". On the right, a forest photo with a "100 Years" logo and a forester with a chainsaw is separated by an orange vertical line carrying an orange round gift icon. A grey previous control sits at the left, a black next control at the right, and a three-dot Scrollmarker below with the first dot active._

**Do use one clear primary message per Item.**

Each Item should communicate a single idea or call to action to help users quickly understand the content.

![Item content](carousel/item-content-61435-1736.png)

_Figure: Do example: a single-item Carousel item with one clear primary message. The grey content block shows the headline "Win a Trip to Canada, Range Rover, and More!", one line of supporting text and a single dark call-to-action button "Participate now", next to a forest photo with a "100 Years" logo that is cut off at the right edge. A previous control sits at the left and a three-dot Scrollmarker below, the first dot active._

**Don’t combine multiple competing messages within a single Item.**

Avoid competing call to action as they reduce clarity and make the content more difficult to scan.

![Item content](carousel/item-content-61435-1746.png)

_Figure: Don't example: a single-item Carousel item with competing messages. The grey content block shows the headline "Win a Trip to Canada, Range Rover, and More!", supporting text and two calls to action side by side, the dark button "Participate now" and the text link "Find out more" with a chevron, next to a forest photo with a "100 Years" logo. This is wrong because competing calls to action reduce clarity and make the content harder to scan._

#### Recommended amount of pages

A Single-Item Carousel should:

- Display 1–5 pages.
- Keep the total number of pages low to reduce navigation effort.
- Ensure users can reach all content without excessive navigation.

If additional pages are required, the Scrollmarker provides an optimized overflow variant for Carousels with more than 6 pages.

![Recommended amount of pages](carousel/recommended-amount-of-pages-62641-98804.png)

_Figure: Two stacked purple placeholder bars for a Single-Item Carousel, each with a Scrollmarker below. Under the label "Default (for less than 6 pages)" the Scrollmarker shows three dots, the first one active and elongated. Under the label "Overflow (for more than 6 pages)" it shows an active elongated dot followed by four regular dots and a smaller fifth dot at the end, indicating further pages beyond the visible dots._

#### Content consistency

Keep the overall visual structure consistent across all Items.

Consistent layouts help users focus on the changing content rather than adapting to changing compositions.

![Content consistency](carousel/content-consistency-61653-2312.png)

_Figure: A Carousel with a consistent item structure. The first item has a grey content block on the left with the headline "Win a Trip to Canada, Range Rover, and More!", supporting text and a "Participate now" button, and a forest photo with an orange gift icon on the right. The next item peeks in at the right edge with the same structure, showing greyed placeholder text "Lorem ipsum dolor", two lines of body text, a button "Lorem ipsum" and the start of an image. A previous control sits at the left, a next control between the items, and a three-dot Scrollmarker below._

## Supported configurations

> **Implementation Note** The Carousel component exposes additional configuration options through its API. While many combinations are technically possible, the Design System defines and supports only the configurations documented on this page. Configurations outside these recommendations have no defined spacing, alignment, or positioning and are not reviewed for design consistency or accessibility. If your product requires a configuration that is not documented here, contact the Design System team. New configurations can be added when validated by a product use case. Go [here](https://www.figma.com/design/lLmw7PfIdKjFG4uT3B2Hyj/Onboarding-%F0%9F%93%96?node-id=446-868&t=zKmRu4kAkxMeRDmK-4) for contact options.

The Carousel supports a wide range of navigation and Scrollmarker configurations. These configurations are based on validated product use cases and should be preferred over custom combinations.

Configurations in Code can be viewed [here](https://release-1-0-0-rc-52--63440bbb95889041542a5ba3.chromatic.com/iframe.html?args=&viewMode=story&id=templates-carousel--vrt).

### Configuration: Single-Item – Navigation Controls Outside, Scrollmarker Outside

Optimized for presenting one primary piece of content with persistent navigation.

#### Specifications

**Variant**

Single-Item

**Navigation Control Variant**

Filled

**Navigation Control Position**

Outside (XL-L) Hidden (M-S)

**Scrollmarker Variant**

Ghost

**Scrollmarker Position**

Outside

**Tap Zones**

False (Pointer) True (Touch)

**Drag**

True (Pointer) False (Touch)

**Swipe**

False (Pointer) True (Touch)

**Peek**

No

**Items per View**

1

**Items per Navigation Step**

1

**Placement**

Main Content Area

**Layout**

Grid

**Responsive:** Navigation Controls are visible from breakpoint L and hidden below L.

![Specifications](carousel/specifications-61695-2340.png)

_Figure: Specification of the Single-Item Carousel with Filled controls in two layouts. Under the label XL-L, a desktop browser window shows Item 1 spanning the full width of the grid, with the grey previous control and black next control outside the item on the left and right, and a Ghost Scrollmarker of three dots below it, all within an orange MAIN label marking the Main content area. Under the label M-S, a phone frame shows Item 1 across the grid columns with only the Scrollmarker below and no navigation controls, also labeled MAIN._

#### Example

My STIHL

**Recommended for**

- Hero stages
- Campaigns
- Promotions
- Marketing messages

![Example](carousel/example-61435-2092.png)

_Figure: Example of a hero-stage style Carousel, for the My STIHL use case, at two breakpoints. Under the label XL-L, the item has a grey content block on the left with the headline "Win a Trip to Canada, Range Rover, and More!", the text "As a thank you for registering your products, we're giving you the chance to win incredible prizes!" and a "Participate now" button, and a forest photo with an orange gift icon on the right, with controls at the sides and a three-dot Scrollmarker below. Under the label M-S, the same content is stacked: photo on top, then headline, text and button, with the Scrollmarker below and no controls._

### Configuration: Single-Item – Navigation Controls Inside, Scrollmarker Inside

Optimized for presenting one primary piece of content with persistent navigation.

#### Specifications

**Variant**

Single-Item

**Navigation Control Variant**

Inverse

**Navigation Control Position**

Inside (XL-L) Hidden (M-S)

**Scrollmarker Variant**

Inverse

**Scrollmarker Position**

Inside

**Tap Zones**

False (Pointer) True (Touch)

**Drag**

True (Pointer) False (Touch)

**Swipe**

False (Pointer) True (Touch)

**Peek**

No

**Items per View**

1

**Items per Navigation Step**

1

**Placement**

Main Content Area

**Layout**

Grid

**Responsive:** Navigation Controls are visible from breakpoint L and hidden below L.

![Specifications](carousel/specifications-62565-16968.png)

_Figure: Specification of the Single-Item Carousel with Inverse controls and Scrollmarker in two layouts. Under the label XL-L, a desktop browser window shows Item 1 filling the grid, with white round previous and next controls placed inside the item at the left and right edges and a white-backed Scrollmarker of three dots overlaid at the bottom center of the item, within an orange MAIN label. Under the label M-S, a phone frame shows Item 1 with only the Scrollmarker overlaid at the bottom of the item and no navigation controls, also labeled MAIN._

#### Example

Image Carousel

**Recommended for**

- Image based Carousels with reduced elements

![Example](carousel/example-62565-16979.png)

_Figure: Example of an image Carousel with reduced elements at two breakpoints, using a photo of an orange and white STIHL chainsaw with a "100" guide bar lying on logs. Under the label XL-L, the image fills the item with small white round previous and next controls inside at the left and right edges and a white-backed three-dot Scrollmarker overlaid at the bottom center. Under the label M-S, a much smaller version of the same image shows only the overlaid Scrollmarker and no controls._

### Configuration: Single-Item – Navigation Controls Inside, Scrollmarker Inside, 50% of grid

Optimized for presenting one primary piece of content with persistent navigation.

#### Specifications

**Variant**

Single-Item

**Navigation Control Variant**

Inverse

**Navigation Control Position**

Inside (XL-L) Hidden (M-S)

**Scrollmarker Variant**

Inverse

**Scrollmarker Position**

Inside

**Tap Zones**

False (Pointer) True (Touch)

**Drag**

True (Pointer) False (Touch)

**Swipe**

False (Pointer) True (Touch)

**Peek**

No

**Items per View**

1

**Items per Navigation Step**

1

**Placement**

Main Content Area

**Layout**

Grid, 50%

**Responsive:** Navigation Controls are visible from breakpoint L and hidden below L.

![Specifications](carousel/specifications-74230-20761.png)

_Figure: A Carousel component in the Single-Item Navigation Control Variant Inverse. The navigation controls are visible from the XL-L breakpoint and hidden below it. The layout is a grid with 50% width, and the carousel includes text describing product highlights. The carousel is placed in the Main Content Area, with one item per view and one item per navigation step. The navigation controls are positioned inside the carousel, and the scrollmarker is also inside. Tap zones are enabled for touch, drag for pointer, and swipe for touch. Peek is not enabled._

#### Example

Image Carousel

**Recommended for**

- Image based Carousels with reduced elements

![Example](carousel/example-74230-20813.png)

_Figure: An example of an Image Carousel component in the single item variant. The carousel is displayed at the "l" breakpoint, with the "XL-L" label indicating the layout size. The carousel includes navigation arrows and a series of dots for selecting images. The text next to the carousel reads "The highlights in detail. Why our customers buy the HSA 130T." and provides additional details about the product features and benefits._

### Configuration: Multi-Item – Navigation Controls Outside, Scrollmarker Outside

Optimized for presenting multiple related Items that users can browse, compare, and discover.

#### Specifications

**Variant**

Multi-Item

**Navigation Control Variant**

Filled

**Navigation Control Position**

Outside (XL-L) Hidden (M-S)

**Scrollmarker Variant**

Ghost

**Scrollmarker Position**

Outside

**Drag**

True (Pointer) False (Touch)

**Swipe**

False (Pointer) True (Touch)

**Peek**

Responsive

**Items per View**

Configurable per breakpoint

**Items per Navigation Step**

Configurable

**Placement**

Main Content Area (XL-L) Extended Content Area (M-S)

**Layout**

Grid Main (XL-L) Grid Extended (M-S)

**Responsive:** Navigation Controls are visible from breakpoint L and hidden below L. Peek is enabled for the supported smaller-breakpoint configuration.

![Specifications](carousel/specifications-61695-2715.png)

_Figure: Specification of the Multi-Item Carousel with Filled controls in two layouts. Under the label XL-L, a desktop browser window shows Item 1, Item 2, Item 3 and Item 4 side by side across the grid, with the grey previous and black next control outside on the left and right and a Ghost Scrollmarker of three dots below, within an orange MAIN label. Under the label M-S, a phone frame shows Item 1 spanning most of the width with the start of the next item peeking in at the right edge, a Scrollmarker below, no controls, and a green EXTENDED label marking the Extended content area._

#### Example

My STIHL

**Recommended for**

- Product categories
- Product recommendations
- Related products
- Inspirational content collections

![Example](carousel/example-61695-2748.png)

_Figure: Two carousel examples with product cards showing a photo, a bold title and a short description. In the XL-L example three cards (IPX 5, AS System, AI Range) are fully visible with a grey previous arrow on the left, a dark next arrow on the right and three scrollmarker dots below, the first one active. In the M-S example one card (IPX 5) is fully visible and a sliver of the next card peeks in from the right, with the three scrollmarker dots below and no arrows._

### Configuration: Single-Item Embedded – Navigation Controls Hidden, Scrollmarker Inside

Optimized for presenting a single piece of media within another component or layout while minimizing visual distraction.

#### Specifications

**Variant**

Single-Item

**Navigation Control Position**

Hidden

**Scrollmarker Variant**

Filled Inverse

**Scrollmarker Position**

Inside

**Drag**

True (Pointer) False (Touch)

**Swipe**

False (Pointer) True (Touch)

**Peek**

No

**Items per View**

1

**Items per Navigation Step**

1

**Placement**

Defined by parent component / layout (e.g. Product Card; visit the [Figma component](https://www.figma.com/design/qXldpLO6gxHJNLdcXIPxYt?node-id=57309-25979) or [Storybook](https://release-1-0-0-rc-52--63440bbb95889041542a5ba3.chromatic.com/?path=/docs/templates-cards-product-card-in-grid--documentation) for more details)

**Layout**

Flex

![Specifications](carousel/specifications-61695-2600.png)

_Figure: Single-Item carousel used inside product cards of a product grid, with the scrollmarker inside the card image. In the XL-L browser mockup eight product cards sit in two rows of four, and in the M-S mobile mockup one product card is shown. Each card has a placeholder image with three scrollmarker dots (first active) at its bottom edge, then Productname, a 3.5 (80) star rating, Categorie, Short description of the product, Available now, the price 11.199,00 € incl. VAT, a Compare checkbox and an orange cart button._

#### Example

STIHL.de: Product Grid

**Recommended for**

- Product image galleries
- Media within Product Cards

![Example](carousel/example-61695-2633.png)

_Figure: Product grid in which each product card contains a single-item image carousel. The XL-L example shows a row of four cards (chainsaw MS 261 C-M twice, MSA 300 without battery and charger, and a ride-on mower), the M-S example shows one MS 261 C-M card. Every card has a product image with three scrollmarker dots (first active) below it, a heart icon, a 3.5 (80) rating, the category Chainsaw, Short description of the product, Available now, the price 11.199,00 € and an orange cart button._

## Responsive Layout

### Responsive Behaviour

The following tables summarize how each supported Carousel configuration adapts across breakpoints. Interaction methods may additionally vary depending on the user's input method.

#### Configuration: Single-Item — Navigation Controls Outside, Scrollmarker Outside

**XL - L**

**M - S**

**Navigation Controls**

Visible, position outside

Hidden

**Scrollmarker**

Outside

**Items per view**

1

**Peek**

No

![Configuration: Single-Item — Navigation Controls Outside, Scrollmarker Outside](carousel/configuration-single-item-navigation-controls-outside-scroll-61435-2196.png)

_Figure: Single-Item carousel with navigation controls and scrollmarker outside the item, shown for XL-L and M-S. In XL-L one large placeholder labeled Item 1 is flanked by a grey previous arrow on the left and a dark next arrow on the right, with three scrollmarker dots (first active) below the item. In M-S a smaller Item 1 is shown with the three dots below it and no arrows (navigation controls hidden)._

#### Configuration: Single-Item — Navigation Controls Inside, Scrollmarker Inside

**XL - L**

**M - S**

**Navigation Controls**

Visible, position inside

Hidden

**Scrollmarker**

Inside

**Items per view**

1

**Peek**

No

![Configuration: Single-Item — Navigation Controls Inside, Scrollmarker Inside](carousel/configuration-single-item-navigation-controls-inside-scrollm-62565-18667.png)

_Figure: Single-Item carousel with navigation controls and scrollmarker inside the item, shown for XL-L and M-S. In XL-L the placeholder labeled Item 1 has a grey previous arrow and a white next arrow overlaid at its left and right edges, and a white pill with three dots (first active) overlaid at its bottom centre. In M-S Item 1 has only the overlaid scrollmarker pill at its bottom and no arrows (navigation controls hidden)._

#### Configuration: Multi-Item — Navigation Controls Outside, Scrollmarker Outside

**XL - L**

**M - S**

**Navigation Control**

Visible, position outside

Hidden

**Scrollmarker Position**

Outside

**Items per View**

Breakpoint-dependent

**Peek**

No

Yes

> The number of Items per View can be configured independently for each breakpoint. The number of Hidden Items adapts automatically based on the total number of Items.

![Configuration: Multi-Item — Navigation Controls Outside, Scrollmarker Outside](carousel/configuration-multi-item-navigation-controls-outside-scrollm-61767-3041.png)

_Figure: Multi-Item carousel with navigation controls and scrollmarker outside, shown for XL-L and M-S. In XL-L four dashed placeholders (Placeholder Item 1 to Placeholder Item 4) are visible side by side between a grey previous arrow on the left and a dark next arrow on the right, with three scrollmarker dots (first active) below. In M-S Placeholder Item 1 is fully visible and the next item peeks in at the right edge, with the three dots below and no arrows (navigation controls hidden)._

#### Configuration: Single-Item Embedded — Navigation Controls Hidden, Scrollmarker Inside

**X - L**

**M - S**

**Navigation Controls**

Hidden

**Scrollmarker**

Inside

**Items per view**

1

**Peek**

No

![Configuration: Single-Item Embedded — Navigation Controls Hidden, Scrollmarker Inside](carousel/configuration-single-item-embedded-navigation-controls-hidde-61767-2955.png)

_Figure: Single-Item Embedded carousel with navigation controls hidden and scrollmarker inside, shown for XL-L and M-S. XL-L shows four product cards in one row and M-S shows one larger product card. Each card has a placeholder image with three scrollmarker dots (first active) at its bottom edge, then Productname, a 3.5 (80) rating, Categorie, Short description of the product, Available now, the price 11.199,00 € incl. VAT, a Compare checkbox and an orange cart button, and no arrows are shown._

### Sizing

The Carousel adapts to the available layout while maintaining consistent proportions and usability across breakpoints. The following recommendations define the supported sizing behavior for each variant.

#### Multi-Item

**Width**

- The number of visible Items can adapt per breakpoint.
- Item width is calculated automatically based on the number of visible Items.
- Items evenly divide the available Viewport width.
- Spacing between Items follows the breakpoint-specific spacing tokens.

**Item sizing**

- Item dimensions are defined by the embedded component (e.g. Card or Media Tile).
- All visible Items should use consistent dimensions within the same Carousel.

![Multi-Item](carousel/multi-item-61818-3150.png)

_Figure: Multi-Item carousel shown at four breakpoints, one below the other. XL shows four wide placeholder items (Placeholder Item 1 to 4) with previous and next arrows and scrollmarker dots. L shows four narrower items, also with arrows and dots. M shows two full items and a sliver of a third, without arrows or dots. S shows one full item and a thin sliver of the next, without arrows or dots; the item width shrinks as the breakpoint gets smaller._

#### Minimum Width

The minimum supported Carousel width is 176px. Carousels are not supported below this width, as the available space is insufficient to provide a usable browsing experience.

![Minimum Width](carousel/minimum-width-61435-2249.png)

_Figure: Carousel at its minimum width: a purple placeholder image with three scrollmarker dots (first active) at its bottom edge, with a dimension line below it labeled 176px that spans the full width of the carousel._

## Behavior

The Carousel supports multiple navigation methods to provide a consistent browsing experience across pointer and touch input. Available navigation methods depend on the selected configuration and input method.

### Navigation Methods

#### Page-based navigation

1. **Single-Item:**
- Displays one Item per page.
- Each navigation step moves exactly one page.

1. **Multi-Item:**
- Displays multiple Items per page.
- Each navigation step moves one complete page.

Page-based navigation is the default. Item-based is configurable but not the standard approach.

![Page-based navigation](carousel/page-based-navigation-62753-23460.png)

_Figure: Page-based navigation shown for two carousels, each with a dashed viewport on the left (previous and next arrows, three scrollmarker dots) and an arrow pointing from a solid purple area on the right into the viewport. The first, Single-Item carousel, has one page containing only Item 1, which fills the whole viewport. The second, Multi-Item carousel, has a page containing Item 1, Item 2, Item 3 and Item 4 side by side, and the whole page moves in at once. The solid area on the right at the top is labeled Page._

#### Navigation Controls

- Navigate sequentially to the previous or next page.
- Become disabled at the beginning and end of the Carousel (they are still focusable).

![Navigation Controls](carousel/navigation-controls-62753-23487.png)

_Figure: Single item Carousel with "Item 1", "Item 2" and "Item 3": the visible "Item 2" is outlined with a dashed frame, and parts of "Item 1" and "Item 3" peek in on either side. A round previous Navigation Control sits at the left edge and a next Navigation Control at the right edge of the visible item, each with a curved arrow pointing towards the neighbouring item to show sequential navigation to the previous or next page. Three Scrollmarker dots below show the middle one as current._

#### Scrollmarker

- Indicate the current page.
- Allow direct navigation to a specific page.

![Scrollmarker](carousel/scrollmarker-62753-23501.png)

_Figure: Scrollmarker row below a single item Carousel, with an elongated dark current-page marker followed by four round dots. Three dots are called out with leader lines: the first dot after the current one "Go to next page (Page 2)" and points up to the peeking next item, the second dot is "Go to Page 3", and the last dot is "Go to Page 6", showing that each marker allows direct navigation to a specific page._

#### Drag

- Allows users to navigate by dragging the Carousel horizontally with pointer input.
- Moves to the previous or next page based on the drag direction.

![Drag](carousel/drag-62939-27758.png)

_Figure: Drag variant of the Carousel with the visible "Item 2" in a dashed frame, "Item 1" peeking in on the left and "Item 3" on the right, previous and next Navigation Controls at the frame edges and three Scrollmarker dots below. Two hand icons inside the frame each have a horizontal arrow: the left hand points right and the right hand points left, showing that the Carousel is dragged horizontally with pointer input in either direction to reach the previous or next item._

Please find the navigation behavior with touch input [here](https://www.figma.com/design/qXldpLO6gxHJNLdcXIPxYt?node-id=61435-1831).

### End Behaviour

- Carousels do not loop infinitely.
- Navigation stops at the first and last page.
- Navigation Controls become disabled when no further content is available (they are still focusable).

![End Behaviour](carousel/end-behaviour-62753-23523.png)

_Figure: Single item Carousel at the last page, showing end behaviour. The previous Navigation Control on the left is active (dark), while the next Navigation Control on the right is greyed out as disabled and marked with a dashed outline; it stays focusable. Of the three Scrollmarker dots below, the last, elongated one is the current page and is also marked with a dashed outline, since navigation stops at the last page and does not loop._

### Consistency

**Do use one navigation style consistently throughout a Carousel.**

![Consistency](carousel/consistency-62753-23534.png)

_Figure: Do: two single item Carousels, "Page 2" and "Page 3", each with a "Placeholder Item". In both, the round dark Navigation Controls sit outside the item on its left and right, and the four Scrollmarker dots sit below the item, with the elongated marker moving from the second to the third dot. One navigation style is used consistently across pages._

**Don’t switch Navigation Control and Scrollmarker placement within the same Carousel.**

![Consistency](carousel/consistency-62753-23547.png)

_Figure: Don't: two single item Carousels, "Page 2" and "Page 3", each with a "Placeholder Item". On Page 2 the dark Navigation Controls sit outside the item at its sides and the Scrollmarker dots sit below it. On Page 3 the light Navigation Controls and the Scrollmarker, in a white pill, are placed inside the item, with the Scrollmarker at the bottom. Switching Navigation Control and Scrollmarker placement within the same Carousel is inconsistent and wrong._

### Nested swipe behaviour

**Don’t use nested Carousels or place Carousels inside horizontally swipeable containers.**

Nested swipe behavior is discouraged because it's technically unstable and can cause issues, particularly on mobile devices. As a result, it's not supported by the Design System.

![Nested swipe behaviour](carousel/nested-swipe-behaviour-62753-23563.png)

_Figure: Don't: mobile screen showing a multi item Carousel of product cards at breakpoint s, with the next card peeking in on the right and a hand icon with a leftward arrow indicating a horizontal swipe. Each card has an image placeholder with its own three-dot image Scrollmarker, a "Promo Flag", "Productname", a 3.5 (80) rating, "Categorie", "Short description of the product", "Available now", "11.199,00 € incl. VAT", a "Compare" checkbox and an orange cart button. Three Scrollmarker dots sit below the cards. The image slider inside a card is a second swipeable Carousel nested in the outer one, which is not supported because it is technically unstable, particularly on mobile devices._

## Motion

The Carousel uses motion to communicate navigation while maintaining orientation and visual continuity. Transitions should feel smooth, predictable, and never distract from the content.

### Motion Specifications

- **Transition:** Slide
- **Duration:** 700ms
- **Easing:** Ease Out – cubic-bezier (0, 0, 0.5, 1)

### Motion Principles

- Motion should not cause layout shifts.
- The visible layout remains stable throughout the transition.
- Only the Track moves; surrounding UI elements remain fixed.
- By default, the Track transitions one page at a time.

### Drag Motion

- During dragging, the Track follows the pointer movement directly.
- When the drag is released, the Track settles on the appropriate page.
- The settling transition uses the defined Carousel easing.
- Surrounding UI elements remain fixed during the interaction.

![Drag Motion](carousel/drag-motion-61435-1960.png)

_Figure: Drag motion of a single item Carousel: a dashed frame at the left holds the empty visible area with the previous Navigation Control greyed out, the next Navigation Control dark and three Scrollmarker dots below, the first being current. "Item 1" is drawn outside the frame to the right, with an arrow pointing left and labelled "700ms", showing the Track settling onto the page after the drag is released, using the defined Carousel easing._

## Accessibility

### Keyboard Interaction

The Carousel must be fully operable using a keyboard. Users must be able to navigate, operate, and exit the Carousel without requiring a pointing device.

#### Keyboard requirements

- All visible interactive elements within the Carousel are keyboard accessible, including Navigation Controls, Scrollmarkers, and interactive elements within visible Items.
- All keyboard-accessible elements provide a visible focus indicator.
- Interactive elements expose an appropriate accessible name, role, and value.
- Keyboard focus never moves to hidden Items.
- Navigating between pages must not move keyboard focus automatically.

![Keyboard requirements](carousel/keyboard-requirements-62524-14316.png)

_Figure: Multi item Carousel with three product cards: "MS 261 C-M" (Chainsaw, 3.5 (80), "Short description of the product", "Available now", "11.199,00 € incl. VAT"), "MSA 300 without battery and charger" (Brush cutter, 3.5 (80), "In-store only", "11.199,00 € incl. VAT", greyed-out cart button) and "MS 162" (Lawn mower, 3.5 (80), "Available now", "11.199,00 € incl. VAT"). Each card has a heart icon and a cart button. A dark focus frame surrounds the first card and its cart button has a visible focus ring. The previous Navigation Control on the left is greyed out and the next one on the right is dark with a focus ring. Three Scrollmarker dots sit below, the first one current._

### Screen Reader Support

The Carousel must fully support Screen Readers using a keyboard. Users must be able to navigate, operate, and exit the Carousel with the Screen Readers support.

#### Carousel Semantics

The Carousel must be exposed as a landmark region using appropriate ARIA semantics.

#### Accessible Name

The Carousel must announce the accessible name of the currently focused Item or interactive element.

#### Position Information

The Carousel must announce the current page and position (for example, “Item 2 of 5” or “Items 1 – 4 of 12”).

#### Accessible Interactive Content

The Carousel must allow the user to access the interactive content within the Items (i.e. buttons).

![Accessible Interactive Content](carousel/accessible-interactive-content-62524-14322.png)

_Figure: Multi item Carousel with four visible items, "Placeholder Item 1" to "Placeholder Item 4", between a dark previous Navigation Control on the left and a next Navigation Control with a focus ring on the right. Three Scrollmarker dots sit below, the middle one being current. A speech bubble at the lower right of the fourth item reads "Items 1 – 4 of 12", the accessible announcement of the visible range._

### Focus Order

#### General principles

- Maintain a logical and predictable keyboard focus order.
- Do not move keyboard focus automatically when the Carousel changes pages.
- Only interactive elements within visible Carousel items may receive keyboard focus.
- Hidden Carousel items must not be keyboard accessible or exposed to assistive technologies.
- After activating a Carousel control, keep focus on the activated control until the user moves it.

#### Configuration with Navigation Controls

1. **Visible Item(s)**
   1. Tab moves to the next Items / interactive elements inside the visible Items, in reading order
   1. Tab moves to Previous Navigation Control from the last visible interactive element.

![Configuration with Navigation Controls](carousel/configuration-with-navigation-controls-62524-14825.png)

_Figure: Two keyboard-navigation diagrams of a multi-item carousel with navigation controls, showing three product cards (MS 261 C-M chainsaw, MSA 300 without battery and charger brush cutter, MS 162 lawn mower) with previous and next arrow buttons and a scrollmarker below. Callout 1a, "Move to the next focusable Item: Tab", shows the first card focused with arrows running from its cart button to the second card and on to the third card's cart button. Callout 1b, "Move to Previous Navigation Control: Tab", shows an arrow from the last visible cart button around the bottom of the carousel to the previous arrow button, marked 1c._

1. **Previous Navigation Control**
   1. Enter moves to the previous page while retaining focus on the control.
   1. Arrow Left / Right moves to the previous / next pages
   1. Tab moves to the Next Navigation Control

![Configuration with Navigation Controls](carousel/configuration-with-navigation-controls-62646-100836.png)

_Figure: Keyboard-navigation diagram of a multi-item carousel with navigation controls: three product cards are fully visible with dashed peek areas of the neighbouring items on both sides. Callout 2a, "Move to Previous Page: Enter", and callout 2b, "Move to Next / Previous Pages: Arrow left or Arrow right", point at the focused previous arrow button on the left, with arrows leading to the previous page. Callout 2c, "Move to Next Navigation Control: Tab", is an arrow from the previous button around the top of the carousel to the next arrow button on the right, and 2b also arrows from the bottom toward the next page._

1. **Next Navigation Control**
   1. Enter moves to the next page while retaining focus on the control.
   1. Arrow Left / Right moves to the previous / next pages
   1. Tab moves to the Scrollmarker

![Configuration with Navigation Controls](carousel/configuration-with-navigation-controls-62646-101704.png)

_Figure: Keyboard-navigation diagram of a multi-item carousel with navigation controls, showing three product cards with dashed peeks of neighbouring items and the next arrow button focused. Callout 3a, "Move to Next Page: Enter", and callout 3b, "Move to Next / Previous Pages: Arrow left or Arrow right", point from the focused next button to the next page on the right, with 3b also looping around the top back to the previous page on the left. Callout 3c, "Move to Scrollmarker: Tab", is an arrow from the next button around the bottom to the dashed scrollmarker below the cards._

1. **Scrollmarker**
   1. Arrow Left / Right moves to Next / Previous Pages and move focus to the new active marker.
   1. Tab after using the arrow keys moves focus into the first visible Item / interactive element of the first visible Item
   1. Tab without having used the arrow keys leaves the Carousel.

![Configuration with Navigation Controls](carousel/configuration-with-navigation-controls-62646-101937.png)

_Figure: Keyboard-navigation diagram of a multi-item carousel with navigation controls and three product cards, where the scrollmarker below the cards is focused. Callout 4a, "Move to Next / Previous Pages: Arrow left or Arrow right", shows arrows from the active marker to the markers on either side. Callout 4b, "Move to next focusable Item: Tab", shows an arrow from the scrollmarker up to the first card, and callout 4c, "Leave Carousel: Tab", shows an arrow from the scrollmarker down to a dashed area below the carousel._

#### Configuration without Navigation Controls

1. **Visible Item(s)**
   1. Tab moves to the next Items / interactive elements inside the visible Items, in reading order
   1. Tab moves to the Scrollmarker from the last visible interactive element.

![Configuration without Navigation Controls](carousel/configuration-without-navigation-controls-62646-102180.png)

_Figure: Two keyboard-navigation diagrams of a multi-item carousel without navigation controls, showing the first two product cards fully and a third card cut off at the right, with a scrollmarker below. Callout 1a, "Move to the next focusable Item: Tab", shows the first card's cart button focused with arrows leading to the second card and the scrollmarker. Callout 1b, "Move to Scrollmarker: Tab", shows an arrow from the second card's focused button to the dashed scrollmarker below._

1. **Scrollmarker**
   1. Arrow Left / Right moves to Next / Previous Pages and move focus to the new active marker.
   1. Tab after using the arrow keys moves focus into the first interactive element of the active item
   1. Tab without having used the arrow keys leaves the Carousel.

![Configuration without Navigation Controls](carousel/configuration-without-navigation-controls-62646-103102.png)

_Figure: Keyboard-navigation diagram of a multi-item carousel without navigation controls, showing two product cards and a third cut off at the right, with the scrollmarker focused below. Callout 4a, "Move to Next / Previous Pages: Arrow left or Arrow right", shows arrows from the active marker to the markers on either side. Callout 4b, "Move to next focusable Item: Tab", shows an arrow up to the first card, and callout 4c, "Leave Carousel: Tab", shows an arrow down to a dashed area below the carousel._

**Don’t make hidden Items reachable using keyboard navigation or expose them to assistive technologies.**

![Configuration without Navigation Controls](carousel/configuration-without-navigation-controls-62524-14393.png)

_Figure: Don't example for a multi-item carousel without navigation controls: only the first product card (MS 261 C-M chainsaw, 11.199,00 € incl. VAT) is visible and focused, with the next card cut off and dashed at its right and a scrollmarker below. An arrow runs from the scrollmarker to the cut-off card, showing that hidden items are reachable by keyboard navigation, which is wrong because hidden items must not be focusable or exposed to assistive technologies._

### Motion

#### Reduce motion

Respect the user’s operating system Reduce Motion preference by minimizing or disabling animated transitions.

## Content and Assets 2/2

### Multi-Item Variant

The Multi-Item Carousel is designed to present a collection of related content. It supports repeatable Item structures that enable efficient browsing and comparison.

#### Item content

The Item supports compact, repeatable content. It may contain:

- Cards
- Media tiles
- Compact content blocks

![Item content](carousel/item-content-61435-1775.png)

_Figure: Multi-item carousel at the large breakpoint with previous and next arrow buttons and a scrollmarker, showing three content cards, each with a photo, a headline, a truncated description and two tags: "Interview with Dr Michael Prochaska" (tags "People and Stories", "Interview"), "One lab for all" (tags "Backstage", "Background Story"), and "Charging and energy management in the STIHL AP system" (tags "Corporate Development", "Background Story"). It illustrates that items can hold compact, repeatable content such as cards._

#### Recommended amount of Items

A Multi-Item Carousel should:

- Display 2–4 visible Items per page.
- Keep the total number of pages low to reduce navigation effort.

If additional pages are required, the Scrollmarker provides an optimized overflow variant for Carousels with more than 6 pages.

![Recommended amount of Items](carousel/recommended-amount-of-items-61435-1806.png)

_Figure: Two schematic multi-item carousels, each with four equally sized placeholder items per page. "Default (for less than 6 pages)" shows a scrollmarker of three dots with the first, active one elongated. "Overflow (for more than 6 pages)" shows a scrollmarker of five dots with the active one elongated and the last dot smaller, indicating further pages._

#### Content consistency

Keep the overall visual structure consistent across all Items.

Consistent layouts help users focus on the changing content rather than adapting to changing compositions.

![Content consistency](carousel/content-consistency-62489-12106.png)

_Figure: Multi-item carousel with a disabled previous arrow, an enabled next arrow and a three-dot scrollmarker, showing three product cards with identical structure: brand logo, favourite heart icon, product image, name (MS 261 C-M, MSA 300 without battery and charger, MS 162), 3.5 star rating (80), product type, short description, availability, price 11.199,00 € incl. VAT and a cart button. The consistent layout across all items lets users focus on the changing content._

## Formatting and Construction 2/4

### Element details – Shared elements

The following elements form the shared foundation of both the Single-Item and Multi-Item Carousel variants. Their structure and behavior remain consistent across all recommended configurations.

#### Container

The container is the outermost wrapper of the Carousel. The container:

- defines the Carousel’s overall layout and boundaries.
- determines its placement within the surrounding page or grid.
- positions navigation elements either outside the viewport or inside as overlays.
- manages responsive behavior across different screen sizes.
- can span the full width of the screen grid or only part of it (for example 50%).

![Container](carousel/container-61435-1979.png)

_Figure: Two variants of a Carousel component: Single-Item and Multi-Item, each shown at different screen sizes labeled Desktop (XL) and Desktop (L). The Single-Item variant shows one item at a time, while the Multi-Item variant shows four items. The layout includes left and right navigation controls, with the left control disabled and the right control enabled. The figure also illustrates the Carousel container spanning the full width of the screen grid and 50% of the grid. The navigation controls are positioned outside the viewport, and the responsive behavior is demonstrated across different screen sizes._

#### Viewport

The viewport defines the visible area of the Carousel. The viewport:

- clips content outside the visible area (overflow: hidden).
- determines how many items are visible at a time.
- serves as the reference area for content movement.

![Viewport](carousel/viewport-62064-22158.png)

_Figure: Viewport of the Carousel as a dashed purple frame around the visible items. In the Single-Item variant only Item 1 is inside the viewport while Item 2 (hidden) and part of the next item continue faded to the right outside the frame; in the Multi-Item variant Item 1 to Item 4 are inside the viewport and Item 5 (hidden) to Item 10 (hidden) are faded outside it, clipped at the edge._

#### Track

The track contains all items and moves within the viewport. The track:

- contains all items.
- manages their horizontal arrangement.
- controls the current position of the visible content.
- moves in response to user navigation, either through the Navigation Controls or via drag. Find more information under [Navigation Methods](https://www.figma.com/design/qXldpLO6gxHJNLdcXIPxYt?node-id=62753-23447)

![Track](carousel/track-62064-22400.png)

_Figure: Carousel track shown as a long horizontal strip of items extending beyond both sides, with a purple double-headed arrow marking the visible viewport range. In the Single-Item variant the viewport is partly over Item 2 while Item 2 (hidden) and Item 3 (hidden) lie beside it, and in the Multi-Item variant Item 3 and Item 4 are fully visible with parts of Item 2 and Item 5 at the edges, while Item 1 and Item 5 to Item 8 are marked (hidden)._

#### Navigation Controls

The Navigation Controls provide sequential navigation through the Carousel. The Navigation Controls:

- are based on the Round Button component and inherit its appearance, states, behavior, and accessibility.
- use chevron icons to indicate the navigation direction.

**Variants**

1. **Filled** (Default for navigation controls positioned outside the Viewport) Used when Navigation Controls are positioned outside the viewport.
1. **Inverse** (Default for inside placement) Used when Navigation Controls are overlaid on media, imagery or dark canvas.

> Filled Inverse is currently based on the dark theme and subject to change as part of the future dark mode concept.

![Navigation Controls](carousel/navigation-controls-61435-2013.png)

_Figure: Navigation Controls as pairs of round buttons with a left and a right chevron, in the five state columns enabled, hover/pressed, focus, disabled and disabled focus. Row 1 Filled shows dark buttons with white chevrons on a light background, and row 2 Inverse shows white buttons with dark chevrons on a black background; hover/pressed turns the buttons grey, focus adds a ring around them, and disabled shows light grey buttons with grey chevrons._

#### Don’t mix Navigation Control variants within the same Carousel.

Use either Filled or Filled Inverse consistently. Navigation Control variants should remain the same throughout the Carousel and must not change during navigation.

![Don’t mix Navigation Control variants within the same Carousel.](carousel/don-t-mix-navigation-control-variants-within-the-same-carous-61435-2019.png)

_Figure: Don't example with two Carousel pages side by side. Page 2 shows a chainsaw photo with white round navigation controls and a white scrollmarker pill, while Page 3 shows a battery and charger photo with dark navigation controls and a dark scrollmarker pill, so the Navigation Control variant changes between pages, which is wrong._

#### Scrollmarker

The Scrollmarker indicates the current page within the Carousel and provides direct navigation. The Scrollmarker:

- indicates the user’s current page within the Carousel.
- allows users to navigate directly to a specific page.
- is clickable and keyboard focusable.
- supports Enabled, Hover, Focus, and Active states.
- not more than 5 rotations are recommended, but if needed an Overflow indicator can be used to indicate that more than than five pages are available.

**Variants**

1. **Ghost** (Default for placement below the Viewport) Used when the Scrollmarker is positioned outside the Viewport.
1. **Filled Inverse** (Default for inside placement and on dark canvas) Used when the Scrollmarker is positioned inside.
1. **Filled** (Special cases) Recommended on brighter images and light canvas that require additional contrast. Can also be used when the Carousel is placed on a colored background to improve visibility.

> **Temporary Color Token Definition** As an interim solution, the Scrollmarker colors are defined using Core Tokens. These will be migrated to Semantic Tokens as part of the future Dark Mode concept.

![Scrollmarker](carousel/scrollmarker-61435-2032.png)

_Figure: Scrollmarker variants in rows: 1 Ghost with dots directly on the background, 2 Filled inside a dark pill, and 3 Inverse inside a white pill. Each row shows a three-page marker with the first page active, and a six-dot marker with the active elongated dot at the first, middle and last position; the active dot is a wide pill and the outer dots shrink when more pages exist. Below, Overflow shows six dots with the first active and the last one smaller, indicating more than five pages._

#### Tap Zones

The Tap Zones provide additional touch interaction areas for sequential navigation. They:

- are invisible touch targets positioned on the left and right sides of the Carousel.
- allow users to navigate to the previous or next page by tapping either side of the Carousel.
- are intended for touch devices only.
- complement swipe gestures as an alternative navigation method.
- are not keyboard focusable and are not announced by assistive technologies.

![Tap Zones](carousel/tap-zones-61435-2043.png)

_Figure: Single-item Carousel with a Placeholder Item inside a dashed purple frame and three scrollmarker dots below. The slightly darker purple strips at the far left and far right edges of the item mark the Tap Zones, the invisible touch areas for going to the previous or next page._

## Figma Implementation Notes

> The Figma component represents the recommended Carousel configurations. Some responsive behaviors cannot be automated in Figma and require manual adjustment when configuring the component. These adjustments represent the Figma components and should not be interpreted as limitations of the code component. The following notes describe these implementation-specific limitations.

### Peek requires manual adjustment

Peek is part of the supported Multi-Item configuration on smaller breakpoints. In Figma, its placement must currently be adjusted manually to represent the intended responsive layout.

![Peek requires manual adjustment](carousel/peek-requires-manual-adjustment-62524-12709.png)

_Figure: Flow diagram on manual adjustment of the Peek in the Multi-Item Carousel on small breakpoints. A phone frame with a Placeholder Item is replaced by a card Carousel set to hug to grow in height depending on content; when changing the width of the carousel or when adding/deleting items, the item within the peek doesn't adapt automatically, shown with a 450px wide first item and a 288px wide peek, or two 136px items and a 288px peek. The final step reads: the width of the item within the peek needs to be set automatically to the same width of the other items, shown as 450px for both the main item and the peek._

### In Figma, Peek is represented using an overlay rather than clipping the Track.

This is a Figma-specific implementation technique and does not define the implementation behavior of the code component.

![In Figma, Peek is represented using an overlay rather than clipping the Track.](carousel/in-figma-peek-is-represented-using-an-overlay-rather-than-cl-62524-12755.png)

_Figure: Three-step diagram of how Peek is shown in Figma. First, the label Overlay added to component for display purposes shows Placeholder Item 1 with a faded second item behind an overlay; next, Overflow of peek not visible on component itself shows Placeholder Item 1 and Placeholder Item 2 side by side without the overlay; finally, Overflow is hidden when component is placed inside an artboard shows a phone frame with Placeholder Item 1 and only a sliver of the second item visible at the right edge._

## Formatting and Construction 3/4

### Element details – Single-Item Variant

The following element details are specific to the Single-Item Carousel variant.

#### Item

The Item represents the primary content of the Single-Item Carousel. The Item:

- is displayed as one item per page.
- occupies the full width of the Viewport.
- supports complex content such as images, media, content blocks, or promotional layouts.

![Item](carousel/item-61435-2265.png)

_Figure: Single-Item Carousel inside a browser window mockup, with Item 1 filling the full dashed purple viewport, a faded left arrow and a grey right arrow on its sides, and three scrollmarker dots below. A dimension line below is labeled Viewport width and spans the full width of Item 1, while Item 2 (hidden) continues faded to the right outside the viewport._

**Do keep all Items the same height.**

Using a consistent Item height prevents layout shifts during navigation and creates a stable, predictable browsing experience.

![Item](carousel/item-61435-2275.png)

_Figure: Do example: single-item carousel on breakpoint l with equal item heights. The purple items "Item 1" and "Item 2" (and a third item cut off at the right edge) all sit exactly between the same top and bottom purple dashed lines, so every Item has the same height. The previous arrow is greyed out, the next arrow is active, and the scroll markers below show the first of three dots selected. Consistent Item height prevents layout shifts during navigation and gives a stable, predictable browsing experience._

**Don’t mix Items with different heights.**

Items with varying heights cause layout shifts, reduce visual consistency, and disrupt the browsing experience.

![Item](carousel/item-61435-2285.png)

_Figure: Don't example: single-item carousel on breakpoint l with items of different heights. "Item 1" fits between the purple dashed top and bottom lines, while "Item 2" is taller and extends above and below those lines, and the third item at the right edge has yet another height. Mixing Item heights causes layout shifts, reduces visual consistency and disrupts the browsing experience._

#### Item Aspect Ratio

Aspect ratios can be used flexibly.

**Recommended aspect ratios**

- Desktop: 16:9
- Tablet: 4:3, 3:2, 16:9
- Mobile: 3:4, 1:1, 16:9

![Item Aspect Ratio](carousel/item-aspect-ratio-61435-2233.png)

_Figure: Recommended Item aspect ratios of the single-item carousel in three columns, each item shown as a purple image placeholder with scroll markers below. "Desktop": one carousel with previous and next arrows at "16:9". "Tablet": three carousels at "4:3", "3:2" and "16:9". "Mobile": three carousels of the same width, labelled "16:9", "1:1" (square) and "16:9", the last one flatter than the first. Aspect ratios can be used flexibly._

**Don’t use aspect ratios that push the Carousel content or Scrollmarkers below the fold.**

![Item Aspect Ratio](carousel/item-aspect-ratio-61818-3135.png)

_Figure: Don't example: single-item carousel on breakpoint l inside a browser window mockup. The purple image item is so tall that its lower part, shown lighter, extends below the bottom edge of the browser window, marked by a dotted purple line, and the scroll markers sit below the fold as well. Aspect ratios that push the Carousel content or Scrollmarkers below the fold must not be used._

## Formatting and Construction 4/4

### Element details – Multi-Item Variant

The following element details are specific to the Multi-Item Carousel variant.

#### Item

The Item represents the primary content of the Multi-Item Carousel. The Item:

- is displayed together with other Items within the Viewport.
- supports repeatable content such as cards, media tiles, or similar compact content blocks.
- is displayed in configurable numbers across breakpoints.
- is arranged to evenly fill the available Viewport width.

![Item](carousel/item-61435-2304.png)

_Figure: Multi-item carousel on breakpoint l inside a browser window. A purple dashed Viewport frame holds four equally wide Items, "Item 1" to "Item 4", with a grey previous button on the left, a dark next button on the right and three pagination dots below (the first one elongated). Each Item is marked below with a dashed dimension "1/x Viewport width", so the Items evenly fill the Viewport width. To the right, outside the browser window, the paler Items "Item 5 (hidden)", "Item 6 (hidden)", "Item 7 (hidden)", "Item 8 (hidden)" and "Item 9 (hidden)" continue the row and are not visible in the Viewport._

**Do keep all Items the same height.**

Using a consistent Item height prevents layout shifts during navigation and creates a stable, predictable browsing experience.

![Item](carousel/item-61435-2314.png)

_Figure: Do example: keep all Items the same height. The multi-item carousel on breakpoint l shows "Item 1" to "Item 4" in the dashed purple Viewport and the paler hidden Items "Item 5 (hidden)" to "Item 9 (hidden)" continuing to the right, all with identical height that exactly fills the dashed frame, with previous and next buttons and three pagination dots below. A consistent Item height prevents layout shifts during navigation and creates a stable, predictable browsing experience._

**Don’t mix Items with different heights.**

Items with varying heights cause layout shifts, reduce visual consistency, and disrupt the browsing experience.

![Item](carousel/item-61435-2324.png)

_Figure: Don't example: do not mix Items with different heights. The multi-item carousel on breakpoint l shows "Item 1" to "Item 4" and the hidden Items "Item 5 (hidden)" to "Item 9 (hidden)" with varying heights: some end above the bottom of the dashed purple frame, while "Item 2", "Item 3", "Item 6 (hidden)", "Item 7 (hidden)" and "Item 9 (hidden)" extend below it. Varying heights cause layout shifts, reduce visual consistency and disrupt the browsing experience._

#### Peek

The Peek provides an affordance that indicates additional content is available and encourages horizontal browsing. The Peek:

- partially reveals the next Item at the right edge of the Viewport and encourages users to continue browsing.
- is primarily used on touch devices.
- adapts to the configured Item width and layout.
- should occupy approximately 10% of the Container width.

![Peek](carousel/peek-61435-2335.png)

_Figure: Multi-item carousel on breakpoint s in a narrow mobile screen with three pagination dots below. The first Item, a pale dashed placeholder labelled "Placeholder Item 1", fills most of the width, and the next Item is partly revealed in stronger purple at the right edge of the Viewport as the Peek. A dashed dimension "10%" marks the width of the Peek, which should occupy approximately 10% of the Container width._
