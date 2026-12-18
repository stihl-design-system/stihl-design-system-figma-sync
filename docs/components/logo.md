---
id: logo
title: Logo
category: component
importNames:
  - DSLogo
package: "@stihl-design-system/components"
keywords:
  - logo
  - brand
  - favicon
  - 100 year logo
figmaFile: Core Components
figmaProject: 02. Core Components
figmaFileKey: qXldpLO6gxHJNLdcXIPxYt
figmaNodeId: 9050:2
figmaVersion: "2434351936498297397"
figmaVersionLabel: DS-519 I Design I Web I Flush alignment standalone links
figmaVersionCreatedAt: 2026-12-18T14:55:45Z
syncedAt: 2026-12-18T15:30:56.747Z
sourceUrl: https://www.figma.com/design/qXldpLO6gxHJNLdcXIPxYt?node-id=9050-2
---

# Logo

## Logo

Overview:

- Information on how the logo is constructed and used can be found in the [STIHL Brand Portal](https://brandportal.stihl.com/de/logo.aspx).
- When the logo is used as an interactive element, the maximum height is 70px.
- The focus state is constructed the same way as the focus for [buttons](https://www.figma.com/design/qXldpLO6gxHJNLdcXIPxYt?node-id=162-126).

![Logo](logo/logo-9050-5860.png)

_Figure: Overview grid of the logo variants as orange squares with white marks. The Default row shows only the Main wide STIHL wordmark logo; the Reduced row shows the Main reduced "S" logo, the Sub-Connected "C" symbol, the Sub-MY STIHL garage symbol and the Sub-iMow "MY iMOW" logo._

### Further guidelines

[Storybook documentation](https://main--63440bbb95889041542a5ba3.chromatic.com/?path=/docs/components-logo--documentation)

### Contribute

Contribute to improving this component by sharing your feedback, asking questions, or suggesting features [here](https://www.figma.com/design/lLmw7PfIdKjFG4uT3B2Hyj/Onboarding-%F0%9F%93%96?node-id=446-868&t=zKmRu4kAkxMeRDmK-4).

## Formatting and Construction

### Size for clickable logos

When the logo is used as an interactive element (i.e. as a link to the homepage inside the topbar) the following height limitations should be kept in mind:

- **max. height:** 70px
- **min. height:** 50px

![Size for clickable logos](logo/size-for-clickable-logos-9763-111.png)

_Figure: Two sizes of the default main STIHL logo side by side with height measurements: the smaller logo is 50px high (minimum) and the larger logo is 70px high (maximum), the allowed height range when the logo is used as a clickable element._

### Focus State

The focus state uses the same styling as for buttons. A 2px wide border in the color grey-deep **(1)** with 2px distance **(2)** between the border an the component.

![Focus State](logo/focus-state-9050-881.png)

_Figure: Focus state of the default main STIHL logo, shown once as "original" and once "zoomed". Callout 1 points at the 2px wide dark grey-deep focus border around the logo, and the two callouts 2 mark the 2px gap between that border and the logo._

## Favicon

Overview:

- The favicon can be displayed by browsers in the browser's address bar, tabs, history, and next to the page's name in a list of bookmarks.

> **If a project requires a different favicon, it must be approved by Corporate Design.** This favicon should be used as default. For any further questions, please send an e-mail to design.system@stihl.de.

![Favicon](logo/favicon-9050-6243.png)

_Figure: Favicon variants for four logos, STIHL ("S"), Connected ("C" symbol), My STIHL (garage symbol) and iMOw ("MY iMOW"), each as an orange square with a white mark in the sizes 16px, 32px, 128px, 180px, 192px and 512px._

## 100 Year Logo

Overview:

- The 100-year logo is a special, temporary mark created to celebrate STIHL’s centenary. It will be used throughout 2026 to communicate the company’s 100th anniversary since its founding.
- In digital applications, the logo will primarily appear in the top bar, as well as in teaser assets or within custom components designed for the anniversary campaign.

![100 Year Logo](logo/100-year-logo-36951-4223.png)

_Figure: Matrix of the 100 Years logo in three colors (rows: black, orange, white on a dark background) and two date options (columns: date: false shows the "100 YEARS" mark only, date: true adds a line and the dates 1926-2026 below it)._

**Additional Information:**

Access all language versions of the 100 Years logo in [SharePoint](https://stihlgroup.sharepoint.com/sites/MMKVUHUB/018_100_years_anniversary/Forms/AllItems.aspx?csf=1&web=1&e=hY9K4g&CID=089fad52%2Dfa0b%2D49e9%2Dbebe%2Dac3e9970e866&FolderCTID=0x0120009D49E9F110A93949AEFB37E63134FCD3&id=%2Fsites%2FMMKVUHUB%2F018%5F100%5Fyears%5Fanniversary%2F001%5F100%20Years%20Logo&ovuser=702ed1df%2Dfbf3%2D42e7%2Da14d%2Ddb80a314e632%2Cbenedikt%2Eschramm%40stihl%2Ede&OR=Teams%2DHL&CT=1775559685637&clickparams=eyJBcHBOYW1lIjoiVGVhbXMtRGVza3RvcCIsIkFwcFZlcnNpb24iOiI0OS8yNjAyMjcwNDIxNSIsIkhhc0ZlZGVyYXRlZFVzZXIiOmZhbHNlfQ%3D%3D).

If you require the l**ogo in high resolution for print applications**, or if you need **detailed print guidelines**, please contact the STIHL Brand Team: Oliver Ecke: [oliver.ecke@stihl.de](mailto:oliver.ecke@stihl.de) Damaris Brenner: [damaris.brenner@stihl.de](mailto:damaris.brenner@stihl.de)

## Formatting and Construction

### Minimum Size

The 100-year logo must be at least **80 px wide** in digital applications.

![Minimum Size](logo/minimum-size-36986-4695.png)

_Figure: Orange 100 Years logo without date with a horizontal measurement below it showing its minimum width of 80px._

### Save Zone

For print applications, the safe zone is defined as 2% of the shorter side of the format in which the logo is placed. **In digital contexts**, where layouts and page sizes are dynamic, the safe zone should be **at least 1/4 of the logo’s height (x)** on all sides.

![Save Zone](logo/save-zone-36986-4720.png)

_Figure: Two orange 100 Years logos, one without date and one with the dates 1926-2026, surrounded by a purple safe zone. The logo height is marked X and the safe zone on every side is 1/4x._

## Usage

### General Guidelines

The 100-year logo can be integrated into components and digital assets. When doing so, keep the following in mind:

- Use only the **three provided brand colors.**
- Ensure **sufficient contrast** against the background for readability.
- **Maintain the safe zone** to avoid overlaps, cropping, or visual clutter

### Example: Top Bar Logo add on

In the top bar, use the **black logo without the date in its minimum size version (80 px width)**. It is placed in the designated add-on slot of the top bar logo component. In development, this will be provided as a predefined property for the brand add-on and doesn’t need to be inserted manually

![Example: Top Bar Logo add on](logo/example-top-bar-logo-add-on-37209-1371.png)

_Figure: Two top bar examples with the STIHL logo and the small orange 100 Years add-on. On the large breakpoint the add-on sits above and to the right of the STIHL logo, overlapping the top edge of the bar, with six icon items labelled "Label" on the right. On the small breakpoint the add-on sits directly next to the STIHL logo, with the five "Label" icon items in a row below._
