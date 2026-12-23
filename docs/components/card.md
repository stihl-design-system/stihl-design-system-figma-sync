---
id: card
title: Card
category: component
importNames:
  - DSLinkCard
  - DSActionCard
  - DSActionCardGroup
package: "@stihl-design-system/components"
keywords:
  - card
  - link card
  - action card
  - product card
  - selectable card
  - tile
figmaFile: Core Components
figmaProject: 02. Core Components
figmaFileKey: qXldpLO6gxHJNLdcXIPxYt
figmaBranchKey: t6AS7q7FIkQdknBVe2LZGA
figmaNodeId: 26075:11591
figmaVersion: "2434221159030588256"
figmaVersionLabel: "Branch: DS-1179 Assessment | Global | Segmented Control"
figmaVersionCreatedAt: 2026-12-18T06:40:34Z
syncedAt: 2026-12-23T11:54:22.148Z
sourceUrl: https://www.figma.com/design/qXldpLO6gxHJNLdcXIPxYt/branch/t6AS7q7FIkQdknBVe2LZGA/Branch?node-id=26075-11591
---

# Card

## Card Types by Primary Interaction

> **Work in Progress** The following components have been tested and are production-ready: Link Card Action Card Some card variants are still being worked on, and minor adjustments may follow. We welcome your feedback.

![Card Types by Primary Interaction](card/card-types-by-primary-interaction-47366-8396.png)

**Link Card — Navigation**

**“I go somewhere.”**

Use when the entire card represents a single navigation target.

- The card behaves like one large link
- No internal interactive elements
- Optimized for fast navigation and scanning

👉 Use when clicking the card should always lead to another page or destination.

[Go to Link Card →](https://www.figma.com/design/qXldpLO6gxHJNLdcXIPxYt?node-id=44431-13637)

![Card Types by Primary Interaction](card/card-types-by-primary-interaction-47366-8402.png)

**Action Card — Actions**

**“I do something.”**

Use when the card is a container for explicit actions.

- The card itself is not interactive
- Actions are triggered via internal elements (e.g. buttons, accordions)
- Optimized for control, precision, and task completion

👉 Use when users need to perform actions directly within the card.

[Go to Action Card ](https://www.figma.com/design/qXldpLO6gxHJNLdcXIPxYt?node-id=47366-6210)→

![Card Types by Primary Interaction](card/card-types-by-primary-interaction-47366-8408.png)

**Selectable Card — Selection**

**“I choose something.” (Out of scope)**

Use when the card itself represents a selectable option.

- The card has a clear selected state
- Supports single or multiple selection
- Actions, if present, are secondary and clearly subordinate

👉 Use when users need to select one or more options from a set.

(Coming soon)

![Card Types by Primary Interaction](card/card-types-by-primary-interaction-47366-8413.png)

**Expandable Card — Information disclosure**

**“I show or hide more information.” (Coming soon)**

Use when the primary purpose of the card is to expand or collapse content.

- Full-card interaction
- No competing primary actions
- Optimized for speed and simplicity

👉 Use when revealing additional information is the main interaction.

(Out of Scope for now)

![Card Types by Primary Interaction](card/card-types-by-primary-interaction-47366-8418.png)

**Product Card — Pattern (based on Action Card)**

**“I explore and act on a product.”**

A pattern built on top of the Action Card, optimized for product-related use cases.

- Reuses the Action Card interaction model
- Combines product information with product-specific actions
- May apply additional content and layout conventions

👉 Use for product-focused scenarios such as comparison, configuration, or management.

[Go to Product Card ](https://www.figma.com/design/qXldpLO6gxHJNLdcXIPxYt?node-id=50728-9936)→

## Link Card

A **Link Card** is a fully clickable card that navigates users to a single destination. It contains no interactive elements and serves as a clear entry point to another page.

**Key Characteristics**

- Single link target: the entire card is clickable and focusable
- No internal actions: no buttons or controls inside the card
- Optional Decorative Link: visual cue only, non-interactive (standard is without Decorative Link
- Flexible layout: supports vertical and horizontal orientations
- Flexible media: allows multiple image aspect ratios
- Fixed structure: predefined content areas (image, headline, text, metadata) that can be included or omitted as needed

**When Not to Use a Link Card**

- When multiple actions are required → use an **Action Card**
- When content is informational only and not meant for navigation
- When users need to compare many attributes → use **Tables** or **Lists**

> **Work in Progress** The Link Card has been tested and is production-ready. Some card variants are still being worked on, and minor adjustments may follow. We welcome your feedback.

**Link Card Vertical**

**alignment: hug**

**alignment: fill**

**padding: medium**

**padding: small**

**Link Card Horizontal**

**padding: medium**

**hug**

**fill**

**content orientation:**

**vertical**

**content orientation: horizontal (with footer)**

**content orientation: horizontal (without footer)**

**padding: small**

**content orientation:**

**vertical**

**content orientation: horizontal (with footer)**

**content orientation: horizontal (without footer)**

**Building Blocks**

**focus**

### Decorative Link

### Media Area: Vertical

### Media Area: Horizontal

### Graphic Area

**aspect ratio: 16:9**

**aspect ratio: 4:3**

**filled**

**aspect ratio: 4:3**

**ghost**

**aspect ratio: 1:1**

**aspect ratio: 3:4**

**aspect ratio: 3:4**

### Card Surface

**outlined**

**elevated**

### Further guidelines

[Storybook documentation](https://main--63440bbb95889041542a5ba3.chromatic.com/?path=/docs/components-cards-link-card--documentation)

### Related elements

[Action Card](https://www.figma.com/design/qXldpLO6gxHJNLdcXIPxYt?node-id=47366-6210)

[Product Card](https://www.figma.com/design/qXldpLO6gxHJNLdcXIPxYt?node-id=50728-9936)

[Table → 🗓️ Coming soon](https://www.figma.com/design/qXldpLO6gxHJNLdcXIPxYt?node-id=26075-11792)

[List → 🗓️ Coming soon](https://www.figma.com/design/qXldpLO6gxHJNLdcXIPxYt?node-id=51015-14934)

### Contribute

Contribute to improving this component by sharing your feedback, asking questions, or suggesting features [here](https://www.figma.com/design/lLmw7PfIdKjFG4uT3B2Hyj/Onboarding-%F0%9F%93%96?node-id=446-868&t=zKmRu4kAkxMeRDmK-4).

## Formatting and Construction

> **Work in Progress** The documentation is a first draft. Changes and optimisations may follow. We welcome your feedback.

### Anatomy

1. **Card (Container)** The outer wrapper that defines layout, visual styling (elevation, radius), and interactive states.
1. **Media Area** Optional top section for visual content.
   1. **Brand Flag** Highlights marketing or promotional messages (e.g. New, Promo, Sale).
   1. **Media Content** Images, video, or other media.
1. **Header** Content area below the media.
   1. **Graphic Area** Placeholder for logos, icons or illsutrations
   1. **Heading** Primary heading (required accessible label).
   1. **Description** Optional supporting text.
   1. **Heading Icon** Optional chevron icon indicating navigation. Use only in reduced card variants.
1. **Footer** Bottom section.
   1. **Metadata** Author, date, reading time, etc.
   1. **Flags** Categories, attributes, or status indicators.
   1. **Decorative Link** Optional visual link indicator; use sparingly.

![Anatomy](card/anatomy-44431-13650.png)

### Variants

Link Cards support two variants:

1. **Outlined (default)** The card container displays an outline. Recommended for most layouts, as it integrates well in grids and avoids visual overload in dense environments.
1. **Elevated** The card container displays a shadow. May be used to visually highlight specific cards or increase separation from the background.

Elevation is **not an indicator of interactivity**. All Link Cards are interactive by default, as their primary purpose is navigation.

See [Interactive States](https://www.figma.com/design/qXldpLO6gxHJNLdcXIPxYt?node-id=44431-13708) for detailed interaction behavior.

![Variants](card/variants-49115-21466.png)

### Layout

**Orientation**

The Link Card supports two orientations: **Vertical** and **Horizontal**.

1. **Vertical Orientation (Default)** Default orientation for most use cases. Elements are stacked vertically: Media Area → Header → Footer
1. **Horizontal Orientation** Used when sufficient horizontal space is available or when a vertical card would become too tall. Media Area is placed on the left und Header and Footer are stacked on the right side.

The Link Card has a defined **responsive behavior** that determines when it switches between Vertical and Horizontal Orientations based on available space.

See [Responsive Behavior](https://www.figma.com/design/qXldpLO6gxHJNLdcXIPxYt?node-id=44615-14919) for details on breakpoints and layout rules.

![Layout](card/layout-44431-13753.png)

**Horizontal Orientation Variants**

For Horizontal Orientation there exist three different variants:

1. **Vertical Content** Media Area on the left; Header and Footer stacked vertically on the right.
1. **Horizontal Content (with Footer)** Media Area, Header, and Footer are placed side by side. Header occupies 2/3, Footer 1/3 of the container grid.
1. **Horizontal Content (without Footer)** Figma-only variant to enable full-width Header when no Footer is present.

> **Info:** In code, the grid expands automatically.

![Layout](card/layout-44898-28733.png)

**Content Distribution**

This property controls whether content stretches to fill available space or sizes itself based on its intrinsic height.

1. **Hug**
   - Content sizes to its intrinsic height
   - No area stretches to fill space
   - Card height varies with content length
   - **Used when:**
      - Cards appear in feeds where visual alignmnet is not necessary
      - Cards appear on their own
1. **Fill**
   - Content stretches to fill remaining space
   - Header is anchored to the top and Footer is anchored to the bottom
   - Card height is defined by its container
   - **Used when:**
      - Cards appear in grids or collections
      - Visual alignment across cards is important
      - Cards need equal heights

> **Info:** In code, the card automatically stretches to 100% height when placed in a grid or masonry layout.

![Layout](card/layout-44676-13719.png)

**Padding**

The Link Card supports two padding variants:

1. **Medium (default)**
1. **Small**

Padding can be selected independently of breakpoints to support different layout densities.

- **Medium:** For content-rich or editorial layouts
- **Small:** For compact layouts such as dashboards or dense grids.

Choose the variant based on content density and available space while maintaining readability and scannability.

![Layout](card/layout-44974-13489.png)

### Sizing & Constraints

The Link Card defines recommended **minimum** and **maximum widths** per orientation to ensure readability and visual consistency. These size constraints represent design boundaries, not hard technical limits.

Minimum and maximum width values define recommended size ranges but **do not control orientation changes or responsive behavior**.

Orientation switching is defined separately by responsive rules. See [Responsive Behavior](https://www.figma.com/design/qXldpLO6gxHJNLdcXIPxYt?node-id=44615-14919) for exact switching logic.

#### Vertical Orientation

- **Minimum width:** 208px
- **Maximum width:** 687px

**Important:** The minimum width should only be used for minimal card variants with up to two content elements. Content-dependent rules (supported elements and minimum combinations) are defined in [Amount of Elements](https://www.figma.com/design/qXldpLO6gxHJNLdcXIPxYt?node-id=44615-15223).

![Vertical Orientation](card/vertical-orientation-44711-18941.png)

#### Horizontal Orientation — Content Vertical

(Media left, content stacked)

- **Minimum width:** 328px
- **Maximum width:** 1408px

**Important:** The minimum width should only be used for minimal card variants with up to two content elements.

Content-dependent rules (supported elements and minimum combinations) are defined in [Amount of Elements](https://www.figma.com/design/qXldpLO6gxHJNLdcXIPxYt?node-id=44615-15223).

![Horizontal Orientation — Content Vertical](card/horizontal-orientation-content-vertical-44711-19764.png)

#### Horizontal Orientation — Content Horizontal

(Media, Header, and Footer aligned horizontally)

- **Minimum width:** 688px
- **Maximum width:** 1408px

**Important:** The minimum width should only be used for minimal card variants with up to three content elements.

Content-dependent rules (supported elements and minimum combinations) are defined in [Amount of Elements](https://www.figma.com/design/qXldpLO6gxHJNLdcXIPxYt?node-id=44615-15223).

![Horizontal Orientation — Content Horizontal](card/horizontal-orientation-content-horizontal-44711-20007.png)

### Resizing Behavior

This section describes how the Link Card and its internal elements resize across different layouts.

- Orientation switching is defined in [Responsive Behavior](https://www.figma.com/design/qXldpLO6gxHJNLdcXIPxYt?node-id=44615-14919).

#### Card Width Behavior

Applies to all card variants unless stated otherwise.

- Cards fill the width of their container by default.
- Width can be user-defined when cards are used outside a grid.
- When placed in a grid, cards fill the space evenly.

![Card Width Behavior](card/card-width-behavior-44431-13766.png)

#### Card Height Behavior

Applies to all card variants unless stated otherwise.

- Card height hugs content by default.
- Height can be user-defined if required by the layout.
- If user-defined, the internal content fills the available vertical space.

![Card Height Behavior](card/card-height-behavior-44711-25075.png)

#### Media Area Behavior

Applies to all card variants.

- Media maintains a locked aspect ratio.
- Media scales proportionally when the card is resized.

**Vertical Orientation**

- Media fills the full card width.
- Height hugs content while preserving the aspect ratio.

**Horizontal Orientation**

- Media fills the height of the card.
- Width hugs content while preserving the aspect ratio.

![Media Area Behavior](card/media-area-behavior-44711-25667.png)

### Color Combinations

1. **On a white background** By default, Link Cards should be placed on a white background (**background-color / primary)**.
1. **On a grey background** A grey background can be used to help distinguish cards from the surrounding content, but it is not mandatory. In these cases, use **background-color / secondary.**

**Guideline:**

- When cards contain many elements, a grey background can improve contrast and visual separation.
- Alternatively, reduce the number of cards per row to improve readability.

![Color Combinations](card/color-combinations-44974-16243.png)

## Content and Assets

> **Work in Progress** The documentation is a first draft. Changes and optimisations may follow. We welcome your feedback.

### Amount of Elements

#### Maximum Number of Elements

A Link Card should not exceed the following elements:

- Brand Flag
- Media Area
- Graphic Area
- Heading
- Description
- Metadata (up to two lines)
- Flags (up to six)
- Decorative Link

> **Accessibility note:** The Heading is mandatory, as it serves as the accessible label for screen readers. All other elements are optional.

![Maximum Number of Elements](card/maximum-number-of-elements-44615-15227.png)

#### Minimum Number of Elements

A Link Card must contain at least two elements:

- Heading (required)
- One additional element of choice

> **Accessibility note:** The Heading is mandatory, as it serves as the accessible label for screen readers. All other elements are optional.

![Minimum Number of Elements](card/minimum-number-of-elements-44964-12860.png)

### Elements

**Image Aspect Ratio**

By default, each card orientation supports two image aspect ratios. These ratios are optimized for common layout needs but can be adjusted if required.

**Vertical Orientation**

- **16:9** Emphasizes card content over visuals.
- **4:3** Balanced image and content proportions. Visual and content have equal emphasis.
- **3:4** Large image. Strong visual emphasis with reduced content space.

**Horizontal Orientation**

- **3:4** Slim image. Suitable when content is the primary focus and the card needs to grow vertically.
- **1:1** Balanced image and content proportions. Visual and content have equal emphasis.
- **4:3** Large image. Strong visual emphasis with reduced content space.

**Custom Ratios** Custom image aspect ratios can be used when needed. Be aware that non-standard ratios may scale differently across breakpoints and card sizes and can impact visual consistency.

![Elements](card/elements-44964-12424.png)

**Graphic Area Sizes**

A Graphic Area is provided as a placeholder for logos, icons, or illustrations.

Two size options are currently available:

- **32px**
- **48px**

Additional sizes may be introduced if required by specific use cases.

![Elements](card/elements-48813-9787.png)

**Heading Styles**

The default heading style is Headline M. Other heading styles may be used when appropriate.

> **Guideline:** Avoid using the uppercase variant, as it reduces readability and scannability.

![Elements](card/elements-44964-13061.png)

**Heading Icon**

A Heading Icon (chevron) may be displayed to indicate navigation.

Use only in cards with:

1. **Heading only**
1. **Heading + Image**

Intended for short headings in cards leading to i.e. categories or overview pages.

![Elements](card/elements-48813-9929.png)

**Decorative Link**

The Decorative Link is an optional visual indicator used to emphasize that a card is clickable. By **default**, cards **do not include** a Decorative Link.

**Use a Decorative Link when:**

- The card’s clickability is not immediately obvious
- The card contains varied content and the Link needs stronger emphasis
- You want increased visual prominence (e.g. marketing or promotional content)
- The link leads to a deeper page or indicates navigation “away” from the current context

The Decorative Link is available in two style variants: **Ghost** and **Filled**.

- **Ghost (default):** Use in most cases. Always pair with an icon to reinforce clickability.
- **Filled:** Use sparingly, reserved for high-priority or especially important links.

![Elements](card/elements-44961-12404.png)

## Behavior & Usage

> **Work in Progress** The documentation is a first draft. Changes and optimisations may follow. We welcome your feedback.

### Interactivity

Link Cards are interactive by default, as their primary purpose is navigation. They behave like a Link and therefore inherit the following states:

- **Enabled** Default interactive state.
- **Hover / Pressed** Visual feedback when a user hovers over or clicks the card.
- **Focus** Indicates the card is currently focused.

Link Cards do not support a disabled state. If navigation is unavailable, do not render the card.

![Interactivity](card/interactivity-44431-13715.png)

### Usage in Context

Link Cards can be used across a variety of layouts, depending on content type, user intent, and available space.

1. **Standalone** Used on content pages or dashboards to link to a specific section or destination. Best suited for focused, high-priority links.
1. **Grid** The primary use case. Ideal for browsing content-driven experiences such as blog overviews, article collections, or media galleries.
1. **Carousel** Suitable for inspirational or promotional content, where discovery is encouraged and not all cards need to be visible at once. Supports lightweight exploration through horizontal scrolling.
1. **List** Best when horizontal space is available and high scannability is required, such as in job listings, search results, or comparison-heavy views.

**Layout Considerations**

- Choose layouts based on content density and user intent (browsing vs. scanning or comparing).
- Interaction patterns may vary by layout (e.g. swipe gestures in carousels, hover states in grids or lists).
- Layouts may adapt responsively across breakpoints (for example, a grid collapsing into a carousel or list on smaller screens).

![Usage in Context](card/usage-in-context-44974-14826.png)

### Responsive behavior

A **recommended responsive model** is defined for the Link Card to determine when it switches between orientations. This model serves as a working default and may be adopted or adapted based on layout requirements.

- Orientation changes are triggered by **available width**, not content length
- Breakpoints and layout transitions are defined in the **schema on the right**

Responsive behavior is independent of the defined width boundaries. For recommended minimum and maximum widths, see [Size Constraints](https://www.figma.com/design/qXldpLO6gxHJNLdcXIPxYt?node-id=44711-18935).

![Responsive behavior](card/responsive-behavior-44615-14923.png)

### Text Overflow

1. As a general guideline, headlines and descriptions should **not exceed three lines** to maintain readability and scannability. The Figma component is set to three lines by default; any additional text will be truncated.
1. In certain layouts or design scenarios, longer headlines or descriptions may be required. In these cases, the **maximum number of lines can be adjusted accordingly** under “Type settings”**.**

![Text Overflow](card/text-overflow-44615-14857.png)

## Accessiblity

> **Work in Progress** The documentation is a first draft. Changes and optimisations may follow. We welcome your feedback.

### Heading = Accessible Label

The Heading is **mandatory** for every Link Card. It provides the accessible name used by screen readers and must clearly describe the card’s destination.

**Guidelines:**

- Headings must be descriptive and meaningful out of context.
- Avoid generic Headings such as “Learn more” or “Read more” without additional context.
- Do not rely on descriptions, metadata, or icons to communicate the primary meaning of the card.

**If a card does not have a clear Heading, it is not accessible.**

![Heading = Accessible Label](card/heading-accessible-label-44615-15160.png)

### One Card, One Action

A Link Card represents a single, primary navigation action. The entire card should link to one destination.

**Guidelines:**

- If additional visual emphasis is needed, use the Decorative Link. Do not introduce separate Links or Buttons inside the Card.

**One Card should communicate one intent and lead to one destination.**

![One Card, One Action](card/one-card-one-action-44615-15179.png)

## Examples

> The use case examples shown feature the new Link Card concept and do not reflect the current state of the product.

> **Work in Progress** The documentation is a first draft. Changes and optimisations may follow. We welcome your feedback.

### Corporate STIHL Journal

A grid of Link Cards used to surface editorial articles and navigate to individual journal entries.

![Corporate STIHL Journal](card/corporate-stihl-journal-44615-15304.png)

### STIHL Career — Job Listings

A list of Link Cards presenting job openings where each card links to the respective job detail page.

![STIHL Career — Job Listings](card/stihl-career-job-listings-44974-29810.png)

## Action Card

An **Action Card** is a slot-based container that groups content and one or more explicit user actions within a structured layout. By default, the card itself is not interactive and does not act as a navigation element. It enables focused interactions through clearly defined internal controls.

In specific pattern implementations (e.g. Product Card), the Action Card may adopt Link Card–like behavior and become fully interactive.

**Key Characteristics**

- No card-level interaction (default): the card container is neither clickable nor focusable
- Internal interactions only: actions (e.g. buttons, toggles, accordions) inside the card are interactive and focusable
- At least one action required: the card must contain a minimum of one interactive element
- Flexible layout: supports vertical and horizontal orientations
- Flexible media: supports multiple image aspect ratios
- Slot-based structure: up to four configurable slots (Media, Header, Footer, Supplementary)

**When Not to Use an Action Card**

- When the card serves navigation only and links to a single destination **→ use a Link Card**
- When the primary interaction is revealing or hiding content **→ use an Expandable Card (coming soon)**
- When the primary interaction is selecting one card among others **→ use a Selectable Card (out of scope)**
- When users need to compare many attributes **→ use Tables or Lists**

> **Work in Progress** The Action Card has been tested and is production-ready. Some card variants are still being worked on, and minor adjustments may follow. We welcome your feedback.

**Action Card Vertical**

**alignment: hug**

**alignment: fill**

**padding: medium**

**padding: small**

**Action Card Horizontal**

**padding: medium**

**alignment: hug**

**alignment: fill**

**content orientation:**

**vertical**

**content orientation: horizontal (with footer)**

**padding: small**

**content orientation:**

**vertical**

**content orientation: horizontal (with footer)**

**Building Blocks**

**focus**

### Media Slot

### Header Slot

### Footer Slot

### Supplementary Slot

**Vertical**

**Horizontal**

**aspect ratio: 16:9**

**aspect ratio: 3:4**

**aspect ratio: 4:3**

**aspect ratio: 1:1**

**aspect ratio: 3:4**

### Footer Slot - Actions

### Graphic Area

**aspect ratio: 4:3**

### Card Surface

**outlined**

**elevated**

### Further guidelines

[Storybook documentation](https://main--63440bbb95889041542a5ba3.chromatic.com/?path=/docs/components-cards-action-card--documentation)

### Related elements

[Link Card](https://www.figma.com/design/qXldpLO6gxHJNLdcXIPxYt?node-id=43951-17695)

[Product Card](https://www.figma.com/design/qXldpLO6gxHJNLdcXIPxYt?node-id=50728-9936)

[Table → 🗓️ Coming soon](https://www.figma.com/design/qXldpLO6gxHJNLdcXIPxYt?node-id=26075-11792)

[List → 🗓️ Coming soon](https://www.figma.com/design/qXldpLO6gxHJNLdcXIPxYt?node-id=51015-14934)

### Contribute

Contribute to improving this component by sharing your feedback, asking questions, or suggesting features [here](https://www.figma.com/design/lLmw7PfIdKjFG4uT3B2Hyj/Onboarding-%F0%9F%93%96?node-id=446-868&t=zKmRu4kAkxMeRDmK-4).

## Formatting and Construction

> **Work in Progress** The documentation is a first draft. Changes and optimisations may follow. We welcome your feedback.

### Anatomy

**Card Structure (Slots)**

The **Action Card** is built on a slot-based structure.

Slots define fixed areas of the card that establish layout, accessibility, and interaction rules. These slots can be filled in flexibly by the user.

1. **Card (Container)** The outer wrapper that contains all slots and defines layout properties such as padding, border, elevation, and corner radius.
1. **Slots**
   1. **Media Slot (Optional)** Reserved area for visual or decorative content.
   1. **Header Slot (required)** Primary content area of the card. This slot cannot be hidden because it contains the card Heading, which is required for accessibility.
   1. **Footer Slot (required)** Area for interactive elements. This slot cannot be hidden because it contains the card’s actions.
   1. **Supplementary Slot (Optional)** Additional area for secondary or expandable content.

![Anatomy](card/anatomy-47366-6413.png)

**Slot Fill Patterns**

In Figma, Action Cards are not provided with empty slots. Instead, each card variant is delivered pre-filled with recommended slot fill patterns representing the most common and validated use cases. Designers can adapt or replace these patterns as needed, while the underlying slot structure remains consistent.

1. **Media Slot (Optional)**
   1. **Brand Flag** Highlights marketing or promotional messages (e.g. New, Promo, Sale).
   1. **Media Content** Images, video, or other visual media.
1. **Header Slot**
   1. **Top Flags** Categories, attributes, or status indicators.
   1. **Graphic Area** Placeholder for logos, icons or illsutrations
   1. **Heading** Primary heading and required accessible label.
   1. **Description** Optional supporting text.
1. **Footer Slot**
   1. **Metadata** Author, date, reading time, etc.
   1. **Bottom Flags** Categories, attributes, or status indicators.
   1. **Buttons** Primary actions (i.e. Save, Delete).
1. **Supplementary Slot**
   1. **Accordion** Reveals additional or advanced information on demand.

![Anatomy](card/anatomy-47366-6442.png)

### Variants

Action Cards support two variants:

1. **Outlined (default)** The card container displays an outline. Recommended for most layouts, as it integrates well in grids and avoids visual overload in dense environments.
1. **Elevated** The card container displays a shadow. May be used to visually highlight specific cards or increase separation from the background.

Elevation is **not an indicator of interactivity.** By default, Action Cards are not interactive. Interaction occurs only through internal elements (e.g. buttons or accordions).

Exceptions can apply in specific pattern implementations (e.g. Product Card), where the card adopts Link Card–like behavior and becomes fully interactive.

See [Interactive states ](https://www.figma.com/design/qXldpLO6gxHJNLdcXIPxYt?node-id=49138-47619)for detailed interaction behavior.

![Variants](card/variants-49132-47209.png)

### Layout

**Orientation**

The Action Card supports two orientations: **Vertical** and **Horizontal**.

1. **Vertical Orientation (Default)**
- Default orientation for most use cases
- Elements are stacked vertically in the following order: **Media Slot → Header Slot → Footer Slot → Supplementary Slot**
1. **Horizontal Orientation**
- Used when sufficient horizontal space is available or when a vertical card would become too tall
- **Media Slot** is placed on the left
- **Header Slot** and **Footer Slot** are stacked on the right
- **Supplementary Slot** is placed below

The Action Card provides a predefined responsive behavior that determines when it switches between vertical and horizontal orientations based on available space. This behavior is aligned with the Link Card.

See [Responsive behavior](https://www.figma.com/design/NUiDfjIK57Feko6GSHYeXz?node-id=47011-7633) for breakpoint definitions and layout rules.

![Layout](card/layout-47366-6612.png)

**Horizontal Orientation Variants**

The horizontal orientation supports two layout variants.

1. **Vertical content**
   - Media Slot placed on the left
   - Header Slot and Footer Slot stacked vertically on the right
   - Supplementary Slot placed below
1. **Horizontal content**
   - Media Slot, Header Slot, and Footer Slot placed side by side
      - Header Slot and Footer Slot are aligned to a container grid
      - Default distribution: Header Slot 2/3, Footer Slot 1/3
      - Slot width distribution can be customized by the user.

> Customization is possible in Figma only after **detaching** the component.

- Supplementary Slot placed below

![Layout](card/layout-47366-6638.png)

**Content Distribution**

This property defines how content is sized vertically within the card.

1. **Hug**
   - Content sizes to its intrinsic height
   - No slot stretches to fill available space
   - Card height varies based on content length
   - **Use when:**
      - Cards appear in feeds
      - Cards are displayed individually
      - Visual alignment across cards is not required
1. **Fill**
   - Content stretches to fill the available space
   - Header Slot is anchored to the top
   - Footer Slot is anchored to the bottom
   - Card height is defined by its container
   - **Use when:**
      - Cards appear in grids or collections
      - Visual alignment across cards is important
      - Cards require equal heights

> **Info:** In code, the card automatically stretches to 100% height when placed in a grid or masonry layout.

![Layout](card/layout-47366-6674.png)

**Padding**

The Action Card supports two padding variants:

1. **Medium (default)**
1. **Small**

Padding can be selected independently of breakpoints to support different layout densities.

- **Medium:** For content-rich or editorial layouts
- **Small:** For compact layouts such as dashboards or dense grids.

Choose the variant based on content density and available space while maintaining readability and scannability.

![Layout](card/layout-47366-6702.png)

### Sizing & Constraints

The Action Card defines recommended **minimum** and **maximum widths** per orientation to ensure readability and visual consistency. These size constraints represent design boundaries, not hard technical limits.

Minimum and maximum width values define recommended size ranges but **do not control orientation changes or responsive behavior**.

Orientation switching is defined separately by responsive rules. See [Responsive Behavior](https://www.figma.com/design/qXldpLO6gxHJNLdcXIPxYt?node-id=44615-14919) for exact switching logic.

#### Vertical Orientation

- **Minimum width:** 208px
- **Maximum width:** 687px

**Important:** The minimum width should only be used for minimal card variants with up to two content elements. Content-dependent rules (supported elements and minimum combinations) are defined in [Amount of Elements](https://www.figma.com/design/qXldpLO6gxHJNLdcXIPxYt?node-id=47366-8357).

![Vertical Orientation](card/vertical-orientation-47366-6732.png)

#### Horizontal Orientation — Content Vertical

(Media left, content stacked)

- **Minimum width:** 328px
- **Maximum width:** 1408px

**Important:** The minimum width should only be used for minimal card variants with up to two content elements.

Content-dependent rules (supported elements and minimum combinations) are defined in [Amount of Elements](https://www.figma.com/design/qXldpLO6gxHJNLdcXIPxYt?node-id=47366-8357).

![Horizontal Orientation — Content Vertical](card/horizontal-orientation-content-vertical-47366-6753.png)

#### Horizontal Orientation — Content Horizontal

(Media, Header, and Footer aligned horizontally)

- **Minimum width:** 688px
- **Maximum width:** 1408px

**Important:** The minimum width should only be used for minimal card variants with up to three content elements.

Content-dependent rules (supported elements and minimum combinations) are defined in [Amount of Elements](https://www.figma.com/design/qXldpLO6gxHJNLdcXIPxYt?node-id=47366-8357).

![Horizontal Orientation — Content Horizontal](card/horizontal-orientation-content-horizontal-47366-6774.png)

#### Content Slot Minimum Width

For the Header Slot and Footer Slot, a minimum width of **160px** is defined to ensure content remains legible, comfortably spaced, and scannable.

![Content Slot Minimum Width](card/content-slot-minimum-width-47366-6795.png)

#### Card Height Guidance

There is no single recommended maximum height for cards; appropriate height depends on **layout, density, and context.**

**General principles**

- Cards are meant to be scannable summaries, not full content containers
- Avoid overloading cards; prioritize clarity and orientation at all times
- Internal scrolling is not permitted — content should truncate, expand, or link to a detail view

**Height recommendations**

- Desktop: **~420–600px**
- Mobile: **~320–480px** (card height should not exceed 60–70% of viewport height)

**Expandable content**

- Expandable sections are excluded from the recommended height and may grow as needed

![Card Height Guidance](card/card-height-guidance-47366-6809.png)

### Resizing Behavior

This section describes how the Action Card and its internal elements resize across different layouts.

- Orientation switching is defined in [Responsive Behavior](https://www.figma.com/design/NUiDfjIK57Feko6GSHYeXz?node-id=47011-7633).

#### Card Width Behavior

Applies to all card variants unless stated otherwise.

- Cards fill the width of their container by default.
- Width can be user-defined when cards are used outside a grid.
- When placed in a grid, cards fill the space evenly.

![Card Width Behavior](card/card-width-behavior-47366-6971.png)

#### Card Height Behavior

Applies to all card variants unless stated otherwise.

- Card height hugs content by default.
- Height can be user-defined if required by the layout.
- If user-defined, the internal content fills the available vertical space.

![Card Height Behavior](card/card-height-behavior-47366-7358.png)

#### Media Slot Sizing Behaviour

Applies to all Action Card variants.

- Media Slots maintain a fixed aspect ratio
- Media Slots scale proportionally when the card is resized

**Vertical orientation**

- Media Slot fills the full card width
- Height adapts to content while preserving the aspect ratio

**Horizontal orientation**

- Media Slot fills the full card height
- Width adapts to content while preserving the aspect ratio

![Media Slot Sizing Behaviour](card/media-slot-sizing-behaviour-47366-7812.png)

### Color Combinations

1. **On a white background** By default, Action Cards should be placed on a white background (**background-color / primary)**.
1. **On a grey background** A grey background can be used to help distinguish cards from the surrounding content, but it is not mandatory. In these cases, use **background-color / secondary.**

**Guideline:**

- When cards contain many elements, a grey background can improve contrast and visual separation.
- Alternatively, reduce the number of cards per row to improve readability.

![Color Combinations](card/color-combinations-47366-8256.png)

## Content and Assets

> **Work in Progress** The documentation is a first draft. Changes and optimisations may follow. We welcome your feedback.

### Amount of Elements

#### Maximum Number of Elements

There is **no defined maximum** number of elements for Action Cards.

However, avoid overcrowding the card to ensure it remains scannable, easy to understand, and adaptable to smaller screens and constrained layouts.

![Maximum Number of Elements](card/maximum-number-of-elements-47366-8361.png)

#### Minimum Number of Elements

An Action Card must contain at least two elements:

- Heading (required)
- At least one action element (e.g. a Button)

> **Accessibility note:** The Heading is mandatory, as it serves as the accessible label for screen readers. All other elements are optional.

![Minimum Number of Elements](card/minimum-number-of-elements-47366-8368.png)

#### Amount of Flags

- **Ideal:** 2–4 flags per card **(1)**
- **Maximum:** 5–6 flags; group or truncate beyond this
- **Guideline:** Primary status first, metadata second **(2)**

![Amount of Flags](card/amount-of-flags-47366-8374.png)

### Slot Fill Pattern Elements

**Flag usage and placement**

The **Media**, **Header**, and **Footer Slot** fill patterns include the Flag component by default.

Flags are flexible and can be used in different areas of the Action Card. The following guidelines help maintain clarity, consistency, and scannability while allowing contextual adaptation.

1. **Brand Flag**
   1. Always placed in the top-left corner
   1. May be combined with other flags
1. **Other flags**
   1. May be placed at the top or bottom of the card - Bottom placement is the default - Top placement may be used depending on layout constraints (e.g. dense footer, no media)
   1. May be combined with the Brand Flag
1. **Consistency**
- Flag placement must be consistent across cards within the same context
- i.e. if one card uses top-aligned flags, all cards in the group must follow

![Slot Fill Pattern Elements](card/slot-fill-pattern-elements-48944-13117.png)

**Don’t use both top and bottom flag placements within the same card.**

![Slot Fill Pattern Elements](card/slot-fill-pattern-elements-48944-13142.png)

**Don’t use the top flag placement together with a Graphic Area.**

![Slot Fill Pattern Elements](card/slot-fill-pattern-elements-48944-13152.png)

**Image Aspect Ratio**

The **Media Slot** fill patterns support a predefined set of image aspect ratios per card orientation. These ratios are optimized for common layout scenarios and visual balance. Custom ratios are supported but should be used with care.

**Vertical Orientation**

- **16:9** Smaller image. Emphasizes card content over visuals.
- **4:3** Balanced image and content proportions. Visual and content have equal emphasis.
- **3:4** Large image. Strong visual emphasis with reduced content space.

**Horizontal Orientation**

- **3:4** Slim image. Suitable when content is the primary focus and the card needs to grow vertically.
- **1:1** Balanced image and content proportions. Visual and content have equal emphasis.
- **4:3** Large image. Strong visual emphasis with reduced content space.

**Custom Ratios** Custom image aspect ratios can be used when needed. Be aware that non-standard ratios may scale differently across breakpoints and card sizes and can impact visual consistency.

![Slot Fill Pattern Elements](card/slot-fill-pattern-elements-48944-13163.png)

**Graphic Area Sizes**

A Graphic Area is provided as a placeholder for logos, icons, or illustrations.

Two size options are currently available:

- **32px**
- **48px**

Additional sizes may be introduced if required by specific use cases.

![Slot Fill Pattern Elements](card/slot-fill-pattern-elements-48944-12820.png)

**Heading Styles**

The **Header Slot** fill pattern supports a predefined Heading, which is set to Headline M by default.

Other heading styles may be applied when required by content hierarchy or layout.

> **Guideline:** Avoid using the uppercase variant, as it reduces readability and scannability.

![Slot Fill Pattern Elements](card/slot-fill-pattern-elements-48944-13185.png)

**Button Group**

The **Footer Slot** fill pattern includes a Button Group consisting of two buttons: one primary and one secondary.

**Layout options:**

- **Non-stretch (default)**
   - Buttons keep their intrinsic width
   - Buttons wrap when horizontal space is insufficient
   - If buttons do not fit side by side, they stack vertically
- **Stretch**
   - Buttons fill the available width
   - Supports horizontal and vertical orientation
   - In both orientations, both buttons expand to the full available width

This configuration allows flexible layouts while giving designers control over balance and emphasis.

> This section will be updated once the main Button Group component is finalized.

![Slot Fill Pattern Elements](card/slot-fill-pattern-elements-48944-13201.png)

**Accordion**

The **Supplementary Slot** fill pattern includes the Accordion component.

When expanded, the Action Card container grows vertically to accommodate the Accordion content.

If the main focus is expanding/collapsing information → use an Expandable Card (coming soon)

![Slot Fill Pattern Elements](card/slot-fill-pattern-elements-48944-13226.png)

### Custom Slot Content

Action Card slots are pre-filled with component instances. These instances can be swapped with any other component (including user-created components) without detaching the card.

This allows designers to incorporate custom designs for use cases not covered by the predefined slot fill patterns. When doing so, ensure that cards remain scannable, not overloaded, and aligned with STIHL design guidelines.

> This will be updated in the future with the dedicated Figma Slot functionality once it has been released.

![Custom Slot Content](card/custom-slot-content-47366-8383.png)

## Behavior & Usage

> **Work in Progress** The documentation is a first draft. Changes and optimisations may follow. We welcome your feedback.

### Interactivity

1. **Default behavior — non-interactive** By default, Action Cards are not interactive. Interaction occurs only through internal elements (e.g. buttons or accordions). The card container itself does not respond to hover, press, or focus states.
1. **Exception — fully interactive behavior** In specific pattern implementations (e.g. Product Card), the Action Card may adopt Link Card–like behavior and become fully interactive. In these cases, the following states apply:
   - **Enabled:** default interactive state
   - **Hover / Pressed:** visual feedback on hover or click
   - **Focus:** indicates keyboard focus

![Interactivity](card/interactivity-49138-47624.png)

### Usage in Context

Action Cards can be used across a variety of layouts, depending on content type, user intent, and available space. They are designed to support focused interactions and decisions directly within the card.

1. **Standalone** Used on content pages or dashboards to surface high-priority actions or self-contained tasks. Best suited for focused interactions where a single card requires user attention.
1. **Grid** The primary use case. Ideal for action-driven collections where users need to compare, manage, or act on multiple items, such as dashboards, management views, or content moderation interfaces.
1. **Carousel** Suitable for lightweight or secondary actions in inspirational or promotional contexts. Supports exploration through horizontal scrolling, where not all actions need to be visible at once.
1. **List** Best when horizontal space is available and high scannability of actions is required, such as in task lists, search results, or operational views.

**Layout Considerations**

- Choose layouts based on interaction density and user intent (acting vs. scanning or comparing).
- Interaction patterns may vary by layout (e.g. swipe gestures in carousels, hover or inline actions in grids or lists).
- Layouts may adapt responsively across breakpoints (e.g. a grid collapsing into a list or carousel on smaller screens).

![Usage in Context](card/usage-in-context-49161-48640.png)

### Responsive behavior

A **recommended responsive model** is defined for the Action Card to determine when it switches between orientations. This model serves as a working default and may be adopted or adapted based on layout requirements. It’s based on the Link Card.

- Orientation changes are triggered by **available width**, not content length
- Breakpoints and layout transitions are defined in the **schema on the right**

Responsive behavior is independent of the defined width boundaries. For recommended minimum and maximum widths, see [Size Constraints](https://www.figma.com/design/qXldpLO6gxHJNLdcXIPxYt?node-id=47366-6726).

![Responsive behavior](card/responsive-behavior-47366-8290.png)

### Text Overflow

1. As a general guideline,
   - **titles** and **descriptions** should not exceed three lines
   - **metadata** should not exceed two lines Figma elements are limited accordingly; any additional text is truncated.
1. In specific layouts or design scenarios, longer text may be required. In these cases, the maximum number of lines can be adjusted under Type settings.

![Text Overflow](card/text-overflow-47366-8335.png)

## Accessiblity

> **Work in Progress** The documentation is a first draft. Changes and optimisations may follow. We welcome your feedback.

### Heading = Accessible Label

The Heading is **mandatory** for every Action Card. It provides the accessible name used by screen readers and must clearly describe the card’s destination.

**Guidelines:**

- Headings must be descriptive and meaningful out of context.
- Avoid generic headings such as “Learn more” or “Read more” without additional context.
- Do not rely on descriptions, metadata, or icons to communicate the primary meaning of the card.

**If a card does not have a clear Heading, it is not accessible.**

![Heading = Accessible Label](card/heading-accessible-label-47366-8349.png)

## Product Card

The **Product Card** is a predefined pattern built on top of the **Action Card**. It reuses the same slot-based structure but provides pre-filled content and layout conventions optimized for product-related use cases.

Unlike the default Action Card, the Product Card is interactive by default and acts as a navigation element while still supporting additional internal actions.

This pattern is designed for scenarios where users explore product information and perform related actions, such as adding a product to favorites or adding it to the cart.

The Product Card supports both **Grid** and **List View** layouts, adapting to different user needs:

- **Grid View** emphasizes visual browsing with larger imagery and minimal information per item, enabling quick scanning of multiple products.
- **List View** prioritizes comparison and decision-making by providing more structured information alongside smaller images.

**Key Characteristics**

- Card-level interaction: the card container is clickable and focusable and typically navigates to a product detail page
- Additional internal actions: secondary actions (e.g. Add to favorites, Add to cart) remain interactive within the card
- Defined media behavior: supports a predefined image aspect ratio optimized for product imagery
- Slot-based structure: based on the Action Card with three slots (Media, Header, Footer)

**Use the Product Card when** Use this pattern when users need to explore product information and perform related actions, such as browsing or comparing products.

**When not to use a Product Card** Use another card type if the primary interaction is not to explore product information.

> **Work in Progress** The Product Card has been tested and is production-ready. Some card variants are still being worked on, and minor adjustments may follow. We welcome your feedback.

**Product Card: Grid View**

**content alignment: hug**

**content alignment: fill**

**Product Card: List View**

**media query: 1192 - 766px**

**content alignment: fill**

**content alignment: hug**

**media query: 1192 - 766px**

**content alignment: hug**

**content alignment: fill**

**Building Blocks**

**focus**

### Product Card: Grid View

**Media Slot**

**Header Slot**

**Footer Slot**

**Top Button**

### Product Card: List View

**Media Slot**

**Header Slot**

**Footer Slot**

**Buttom Button**

### General

**Battery Logos**

**Rating**

**Status**

**Card Surface**

**outlined**

**elevated**

### Further guidelines

[Storybook documentation](https://main--63440bbb95889041542a5ba3.chromatic.com/?path=/docs/templates-cards-product-card-in-grid--documentation)

### Related elements

[Link Card](https://www.figma.com/design/qXldpLO6gxHJNLdcXIPxYt?node-id=43951-17695)

[Action Card](https://www.figma.com/design/qXldpLO6gxHJNLdcXIPxYt?node-id=47366-6210)

### Contribute

Contribute to improving this component by sharing your feedback, asking questions, or suggesting features [here](https://www.figma.com/design/lLmw7PfIdKjFG4uT3B2Hyj/Onboarding-%F0%9F%93%96?node-id=446-868&t=zKmRu4kAkxMeRDmK-4).
