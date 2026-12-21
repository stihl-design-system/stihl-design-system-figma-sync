---
id: dialog
title: Dialog
category: component
importNames:
  - DSDialog
package: "@stihl-design-system/components"
keywords:
  - dialog
  - modal
  - overlay
  - confirmation
figmaFile: Core Components
figmaProject: 02. Core Components
figmaFileKey: qXldpLO6gxHJNLdcXIPxYt
figmaNodeId: 14115:4051
figmaVersion: "2435465110406415018"
figmaVersionLabel: Components published
figmaVersionCreatedAt: 2026-12-21T14:55:44Z
syncedAt: 2026-12-21T15:29:23.388Z
sourceUrl: https://www.figma.com/design/qXldpLO6gxHJNLdcXIPxYt?node-id=14115-4051
---

# Dialog

## Dialog

Overview:

- Common use cases are confirmation dialog, form dialog, informational dialog and selection dialog.
- The dialog component is suited for tasks (use cases) that are closely connected to the main flow.
- The dialog size adjusts to the inserted content.
- Content overflow: header area and footer area are sticky, while the content area is scrolls.
- Ensure a clear hierarchy between the headline and content, so that the user can navigate quickly and move on.
- When on mobile 3 or more buttons, use small buttons to leave more space for the content area.
- When the dialog opens, focus should be set to the first actionable element.

### Component

![Component](dialog/component-14272-47797.png)

_Figure: A dialog component with two variants: one for desktop and one for mobile viewports. It shows the dialog with and without overflow, illustrating how the layout changes. The dialog includes a header with a heading and a close button, and a footer with three buttons arranged horizontally on desktop and vertically on mobile. The desktop variant has the primary button positioned to the left, while the mobile variant also places the primary button at the left. The text "Heading" represents the title of the dialog, "❖ Placeholder" indicates an area for content, and "Button" labels the actionable elements..._

#### Further guidelines

[Storybook documentation](https://main--63440bbb95889041542a5ba3.chromatic.com/?path=/docs/components-dialog--documentation&globals=backgrounds.name:!undefined;backgrounds.value:!undefined)

Decision tree

#### Similar components

**Component**

**Trigger**

**Placement**

**Content**

**Intention**

**Tooltip**

Hover or focus of an interactive element

In proximity to the triggering element, non-modal

Text only

Provide short, contextual information or clarify unlabeled controls

**Popover**

Click or tap of an interactive element

In proximity to the triggering button, non-modal

Text, icon, image and interactive elements

Provide additional information or quick actions without leaving the current context

**Dialog**

Triggered by the system in response to user interaction

Center of the screen, with backdrop, modal

Text, icon, image and interactive elements

Confirm important actions, guide users through complex tasks, or temporarily block interaction to focus attention

**Toast**

Triggered by the system in response to user interaction

Bottom of the screen, non-modal

Text, icon, and optional dismiss button

Provide brief, lightweight feedback on user actions such as error or success.

**Notification**

Triggered by the system in response to events or interactions

Within the content area of the page, in relation to relevant elements

Text, icon, links and buttons

Deliver important updates or status messages that may require user attention or follow-up

#### Related elements

[Drawer](https://www.figma.com/design/qXldpLO6gxHJNLdcXIPxYt?node-id=16282-9317)

[Combobox](https://www.figma.com/design/qXldpLO6gxHJNLdcXIPxYt/Pattern-Library-%F0%9F%96%A5-Web-1.0?node-id=2659-3954)

[Fieldset](https://www.figma.com/design/Ie2r0R9QwjEc7O3nrFbXhV/Web-Pattern-Library?node-id=8-154)

[Toast](https://www.figma.com/design/qXldpLO6gxHJNLdcXIPxYt/Pattern-Library-%F0%9F%96%A5-Web-1.0?node-id=8844-4923)

[Notification](https://www.figma.com/design/qXldpLO6gxHJNLdcXIPxYt/Pattern-Library-%F0%9F%96%A5-Web-1.0?node-id=7251-8)

[Button](https://www.figma.com/design/qXldpLO6gxHJNLdcXIPxYt/Pattern-Library-%F0%9F%96%A5-Web-1.0?node-id=162-126)

[Tooltip](https://www.figma.com/design/HovZmjHiwxguawTWTO6ibS/DS-1085-Design-%7C-Web-%7C-Tootlip?node-id=36194-1244)

[Popover](https://www.figma.com/design/qXldpLO6gxHJNLdcXIPxYt?node-id=26075-11456)

#### Contribute

Contribute to improving this component by sharing your feedback, asking questions, or suggesting features [here](https://www.figma.com/design/lLmw7PfIdKjFG4uT3B2Hyj/Onboarding-%F0%9F%93%96?node-id=446-868&t=zKmRu4kAkxMeRDmK-4).

## Formatting and Construction

### Anatomy

1. **Custom header area**
1. **Custom content area (optional)**
1. **Custom footer area (optional)**
1. **Backdrop**

![Anatomy](dialog/anatomy-14272-47816.png)

_Figure: Anatomy of the dialog with four numbered callouts: a white dialog panel on a grey backdrop contains three purple dashed slots stacked vertically. Callout 1 points at the custom header area, labelled "Header Area". Callout 2 points at the custom content area (optional), labelled "Content Area". Callout 3 points at the custom footer area (optional), labelled "Footer Area". Callout 4 sits on the grey backdrop below the panel and refers to the backdrop._

#### Figma component

Although technically a freely configurable slot, the figma components for **header area (1)** and **footer area (3)** provide a few options for common use case. The content area can be replaced with a **placeholder component (2)** that contain an additional text or image option.

Feel free to swap this with your own placeholder components or modules.

![Figma component](dialog/figma-component-15855-11099.png)

_Figure: A dialog component for desktop view with no overflow, featuring a header area, a content area with a placeholder, and a footer area. The numbered callouts point to the header area labeled "Heading" (1), the content area with a placeholder labeled "❖ Placeholder" (2), and the footer area containing buttons labeled "Button" (3). The header and footer areas are configurable slots with options for common use cases, while the content area can be replaced with custom placeholder components or modules._

### Sizing

#### Minimum width

The dialog adjusts to the width of the inserted content. Minimum size ist based on the smallest viewport size: 272px

![Minimum width](dialog/minimum-width-14272-47931.png)

_Figure: Two schematic dialogs, one in a desktop browser window and one in a narrow mobile window, each shown as a small white panel with a header line, close button, content block and dark button. Dashed purple vertical lines at the left and right edges of each dialog and a horizontal arrow dimension below it, labelled "min. 272px" in both cases, show the minimum dialog width, based on the smallest viewport size._

#### Maximum width

The dialog adjusts to the width of the inserted content. It can’t exceed [content narrow area ](https://www.figma.com/design/JyyYtoCYbtJrzqHs38OXSQ/Grid-%26-Spacing-%F0%9F%A7%AE?node-id=1-132)width.

**Minimum space between browser edge and dialog, left and right:**

- On bigger screens the distance is 40px.
- On smaller screens it is 24px.

![Maximum width](dialog/maximum-width-14741-8360.png)

_Figure: Three schematic dialogs in browser windows showing the maximum width. At the top, on a large window, a dialog is centred and a horizontal arrow dimension below it, labelled "max. content narrow", marks that the dialog cannot be wider than the content narrow area. At the bottom left, on a medium window, a dialog fills most of the width and the arrow between the left window edge and the dialog is labelled "min. 40px", the minimum space on bigger screens. At the bottom right, on a narrow mobile window, the left gap is labelled "min. 24px", the minimum space on smaller screens._

#### Maximum height

The dialog adjusts to the length of the inserted content. Content overflow may occur.

**Minimum space between browser edge and dialog, top and bottom:**

- On bigger screens the distance is 40px.
- On smaller screens it is 24px.

![Maximum height](dialog/maximum-height-15894-7760.png)

_Figure: Two schematic tall dialogs in browser windows showing the maximum height. On the left, a desktop window with the dialog centred: vertical arrow dimensions mark "min. 40px" between the top window edge and the dialog top and "min. 40px" between the dialog bottom and the bottom window edge. On the right, a narrow mobile window with the same gaps labelled "min. 24px" at top and bottom. Each dialog shows a header line, close button, large content block and a dark button._

#### Content overflow

- **The content area is scrollable.**
- Header area and footer area are sticky.
- Both header and footer get a border.

![Content overflow](dialog/content-overflow-16004-5948.png)

_Figure: A dialog component with content overflow, showing both desktop and mobile viewports. The dialog has a scrollable content area, with sticky header and footer areas that both have borders. The desktop variant shows a horizontal footer with three buttons, while the mobile variant shows a vertical footer with the same buttons. The header includes a heading and a close button. The text placeholder contains "Heading" and a "Lorem ipsum" paragraph, and the footer contains three buttons labeled "Button"._

#### Placement

The content area can be various lengths and widths.

The dialog moves in from the top and is placed in the center of the viewport.

![Placement](dialog/placement-14272-47938.png)

_Figure: Two schematic browser windows, a wide one and a narrow one, on a grey backdrop. In each, a white dialog wireframe with a heading bar, a close icon, a grey content block and a dark button sits in the middle. Purple dashed lines cross the viewport horizontally and vertically, showing that the dialog is centered in the viewport._

### Motion

[Motion guidelines →](https://www.figma.com/design/UYHZEckQObDvLuuRoMP8ps/Styles-%F0%9F%AA%AD?m=auto&t=4yiq5f9rjU14BQYJ-6)

#### Enter animation dialog

**Animation type:** move: in from top to center fade: opacity (0-100%) **Duration:** 400ms **Easing:** motion-functional-ease-out

#### Backdrop dimming

**Animation type:** move: in from top to center fade: opacity (0-100%) (color: black 50%) **Duration:** 400ms **Easing:** motion-functional-ease-out

![Backdrop dimming](dialog/backdrop-dimming-14303-49206.png)

_Figure: A dialog component with a backdrop dimming effect for a desktop viewport. The dialog, labeled "Drawer," moves in from the top to the center and fades from 0% to 100% opacity. The backdrop fades from 0% to 100% opacity with a color of black at 50%. The dialog contains a heading, a placeholder, and several buttons. The animation duration is 400ms with an easing type of motion-functional-ease-out._

#### Exit animation dialog

**Animation type:** move: out from center to top fade: opacity (100-0%) **Duration:** 400ms **Easing:** motion-functional-ease-in

#### Backdrop dimming

**Animation type:** fade: opacity (100-0%) (color black 50%) **Duration:** 400ms **Easing:** motion-functional-ease-in

![Backdrop dimming](dialog/backdrop-dimming-14741-8365.png)

_Figure: A dialog component with backdrop dimming for a desktop viewport. The dialog includes a heading, a placeholder, and three buttons. The backdrop dimming animation fades from 100% to 0% opacity with a black color at 50% intensity over 400 milliseconds using motion-functional-ease-in easing. The dialog drawer moves out from the center to the top while fading from 100% to 0% opacity._

## Content

### Hierachy

In most cases, the user’s task in the dialog disturbs the user-flow.

It is important to ensure a clear hierarchy, so that the user can navigate quickly and move on.

![Hierachy](dialog/hierachy-14884-5996.png)

_Figure: A dialog component with a header-dialog containing a heading "You will read this first," a close button, and a viewport for desktop. Below the heading, there is a placeholder with the text "And then you will read this line next." The footer-dialog includes two buttons labeled "Accept all" and "Cancel," arranged horizontally with the primary button positioned on the left. The layout emphasizes a clear hierarchy to guide the user's navigation quickly through the dialog._

### Custom header area

#### Formatting examples

1. Heading L with topline
1. Uppercase is better suitable for large dialogs.
1. [Title component](https://www.figma.com/design/Ie2r0R9QwjEc7O3nrFbXhV/Web-Pattern-Library?node-id=7-19) is better suitable for impactful and emotional headers.
1. Content icon placed left of the heading and subline.

![Formatting examples](dialog/formatting-examples-14272-47976.png)

_Figure: Four dialog header formats, each with a close icon at the top right and a numbered callout on the left. Callout 1: small "Topline" above the heading "Heading L". Callout 2: the uppercase heading "HEADING M UPPERCASE", better suited to large dialogs. Callout 3: the "TITLE COMPONENT" with a short dash below it, better suited to impactful and emotional headers. Callout 4: a grey round icon with a graduation cap to the left of "Heading L" and the bold "Subline" below it._

#### Header as a message

Short messages can be placed completely in the header element. It adds visual clarity.

**When using the header as the main copy, the custom content area must remain empty.**

![Header as a message](dialog/header-as-a-message-14684-4630.png)

_Figure: A header-dialog component with a message in the header element, designed for desktop viewport. It includes a close button in the top right corner, and a footer-dialog with two horizontally aligned buttons labeled "Add service" and "Cancel," where "Add service" is the primary button positioned to the left. The header contains the text "Are you sure you want to add the “speech to Text” service to the node-test-app?" and the custom content area is empty._

### Custom content area

#### Long copy, input fields

Keep copy short, when in combination with a input field component or fieldset container.

[Input guidelines →](https://www.figma.com/design/qXldpLO6gxHJNLdcXIPxYt/Pattern-Library-%F0%9F%96%A5-Web-1.0?node-id=1591-2)

[Fieldset guidelines →](https://www.figma.com/design/Ie2r0R9QwjEc7O3nrFbXhV/Web-Pattern-Library?node-id=8-154)

![Long copy, input fields](dialog/long-copy-input-fields-14515-4626.png)

_Figure: A "Don't" example of a dialog component with long copy and input fields. It includes a header-dialog with the heading "Case access" and a close button, two input fields labeled "Case ID" and "Password," and a footer-dialog with two buttons labeled "View case" and "Cancel." The example is marked as a "Don't" because it combines lengthy text with input fields, which goes against the guideline to keep copy short when in combination with input fields._

#### Edge case: large content areas

The dialog follows the size of the content area.

Optimize the content and test edge cases like extra large and small screens.

Especially with images and iframe elements, like maps.

![Edge case: large content areas](dialog/edge-case-large-content-areas-14272-47982.png)

_Figure: A dialog component in the viewport=desktop layout, featuring a header-dialog with a heading labeled "Machine lorem ipsum" and a close button. The dialog expands to fit the size of its content area, which includes a large image of a chainsaw. The text emphasizes optimizing content and testing edge cases, particularly with large elements like images and iframes._

#### Edge case: columns

Add a column lay-out to the custom area if needed.

A few examples of possible layouts:

- 50/50
- 60/40
- 40/60
- 33/33/33

**Note:** In this use case contains a 50/50 column lay-out and the footer is left empty.

![Edge case: columns](dialog/edge-case-columns-15427-8109.png)

_Figure: A dialog component with a 50/50 column layout, featuring a product description on the right and an image on the left. The right column contains the heading "IMOW® 5," the price "1999,00 €," product details, and a button labeled "Zur Produktseite" with an outline variant, enabled state, medium size, and no icon. The header includes the text "Model lorem ipsum" and a close button, and the footer is left empty._

### Custom footer area

#### Hierarchie: Button pairing

Consider the order and hierarchy, when pairing button styles. Read the extensive [alignment and pairing guidelines ](https://www.figma.com/design/qXldpLO6gxHJNLdcXIPxYt/Pattern-Library-%F0%9F%96%A5-Web-1.0?node-id=1883-9858&t=sVQWNMJR5xeiaak3-4)on buttons.

![Hierarchie: Button pairing](dialog/hierarchie-button-pairing-14272-48011.png)

_Figure: Two button pairings, each with a purple plus sign between the buttons. Top row: a dark filled button "Filled" next to an outline button "Outline". Bottom row: the dark filled button "Filled" next to a ghost button "Ghost" with a chevron-right icon on the right and no border. In both pairings the filled button, as the primary action, comes first on the left._

#### Number of action buttons

1. If zero, the close icon is mandatory.
1. Ideally, use a close button, additionally to the buttons in the action area.
1. If needed, use more than 2 buttons in max 2 different styles.
1. In case of many buttons, combine inline links in the content area with the buttons in the action area.

![Number of action buttons](dialog/number-of-action-buttons-14272-47905.png)

_Figure: Various states and layouts of the dialog component in the STIHL Design System, focusing on the number of action buttons. Callout 1 shows a dialog with a confirmation message and no action buttons, only a close icon. Callout 2 depicts a dialog with two action buttons: "Add service" and "Cancel." Callout 3 shows a dialog with three action buttons: "Add service," "Read details," and "Cancel." Callout 4 demonstrates a dialog with detailed information, including inline links within the content area and three action buttons: "Accept all," "Reject all," and "Cancel." The dialogs are shown for both desktop and mobile viewports, with buttons arranged horizontally on desktop and vertically on mobile..._

#### Button placement recommendation

1. Left aligned, together with the copy. Buttons are faster reached by eye and/or mouse.
1. Right alignment is common for dialogs with actions that proceed (e.g., "Next", "Submit")

![Button placement recommendation](dialog/button-placement-recommendation-15905-5959.png)

_Figure: Two wireframes of browser windows showing button placement. Callout 1 shows a page with form field placeholders where a filled black button and an outline button sit left-aligned directly below the content (recommended: reached faster by eye or mouse). Callout 2 shows a centered dialog-like panel with a step progress bar and two columns of fields, where an outline button and a filled black button are right-aligned at the bottom, common for actions that proceed, such as "Next" or "Submit"._

#### Button placement warning

Do not center the button or paired buttons

![Button placement warning](dialog/button-placement-warning-14943-5487.png)

_Figure: A dialog component with a header-dialog containing the text "Are you sure you want to add the “speech to Text” service to the node-test-app?" and a close button, and a footer-dialog with two buttons labeled "Add service" and "Cancel". The buttons are centered, which is marked as a "Don't" example, indicating that buttons or paired buttons should not be centered in a dialog. The primary button is positioned to the left._

**Exception: slider and pagination.** You may place the pagination in the center of the custom footer area.

![Button placement warning](dialog/button-placement-warning-14943-5481.png)

_Figure: Exception example for slider and pagination: a wireframe of a small dialog on a dimmed browser window, with a header bar and close button, a large image placeholder, and a centered footer containing pagination controls (a small square, a wider bar and another small square). Pagination may be placed in the center of the custom footer area._

**Mobile**

#### Stacked buttons

The buttons in the footer area should be stacked on mobile screens. The primary actions is in most cases at the top.

![Stacked buttons](dialog/stacked-buttons-15905-5964.png)

_Figure: Bottom part of a mobile dialog (the top is cropped) with lorem ipsum text above three full-width stacked footer buttons, all labelled "CTA": a dark filled primary button at the top, followed by two outline buttons. On mobile screens the footer buttons are stacked vertically, with the primary action usually at the top._

#### Small buttons

The footer area is sticky and can take up too much height.

**\< 3 buttons** Default button size allowed. Test the viewport in all browsers. otherwise consider the small button size

**3 buttons** Default and small buttons allowed.

**\> 4 buttons** When 4 or more buttons are needed, use small buttons. Also, consider placing inline links and buttons in the content area.

![Small buttons](dialog/small-buttons-15905-6740.png)

_Figure: Bottom part of a mobile dialog (the top is cropped) with lorem ipsum text containing an inline link, above four full-width stacked small buttons all labelled "CTA": one dark filled primary button at the top and three outline buttons below. Small buttons are used so the sticky footer takes less height; with 4 or more buttons small buttons should be used and inline links or buttons in the content area considered._

## Behavior

### User interaction required

In case the user closes **(1)** the dialog, the exit animation is triggered immediately.

Closing the dialog by click on the backdrop **(2)** can be disabled. The default is enabled.

![User interaction required](dialog/user-interaction-required-14836-5570.png)

_Figure: A dialog component with a header-dialog containing a heading, a close button, and a placeholder, and a footer-dialog with three buttons in a horizontal layout. The numbered callout 1 points at the close button in the header-dialog, indicating that clicking it triggers the exit animation immediately. The numbered callout 2 points at the backdrop of the dialog, indicating that clicking it to close the dialog can be disabled, but is enabled by default._

### Focus management

When the dialog opens, focus should be set to the first actionable element, typically the primary action button or the first input field **(1)**. It can also be the close icon.

![Focus management](dialog/focus-management-14272-48021.png)

_Figure: A dialog component labeled "Case access" with a header and footer layout for desktop viewports. The dialog includes input fields for "Case ID" and "Case password," along with two buttons: "View case" and "Cancel." The numbered callout 1 points to the first input field labeled "Case ID," indicating that focus should be set to this element when the dialog opens. The close button is also present in the header._

### Loading state

In case data-heavy tasks are connected to the action, provide visual feedback, such as [the loading spinner within the button.](https://www.figma.com/design/qXldpLO6gxHJNLdcXIPxYt/Pattern-Library-%F0%9F%96%A5-Web-1.0?node-id=1404-8289&t=sVQWNMJR5xeiaak3-4)

The other actions are disabled while submit is ongoing. The dialog does not close, while the submit is pending.

![Loading state](dialog/loading-state-14272-47830.png)

_Figure: A dialog component in the loading state, specifically an "Edit active time" dialog. The dialog includes fields for "Active time Every Thursday," "Start time," "End time," "Mowing zone," "Enable instance," and "Enable series." While the submit action is ongoing, the loading spinner appears within the button, and other actions are disabled. The dialog remains open until the submit process is complete. The board is marked as a "Do" example, indicating this is the correct approach for handling data-heavy tasks in a dialog._

## Usage Guidelines

### Functionality & Priority

Components are chosen based on their level of urgency:

1. **Dialog** Highest urgency. Requires explicit user action before continuing. → [See Dialog](https://www.figma.com/design/qXldpLO6gxHJNLdcXIPxYt?node-id=14115-4051)

1. **Notification / Toast** Draws attention but does not block usage. Useful for immediate or transient feedback. → [See Notification](https://www.figma.com/design/qXldpLO6gxHJNLdcXIPxYt?node-id=7251-8) → [See Toast](https://www.figma.com/design/qXldpLO6gxHJNLdcXIPxYt?node-id=8844-4923)

1. **Banner** Persistent but non-blocking. Ideal for supporting information, promotions, or optional actions. → [See Banner](https://www.figma.com/design/Ie2r0R9QwjEc7O3nrFbXhV/Web-Pattern-Library?node-id=7171-9055)

![Functionality & Priority](dialog/functionality-priority-40483-6579.png)

_Figure: Three types of UI components: Dialog, Notification/Toast, and Banner, each with different levels of urgency. The numbered callout 1 points to a Dialog component, which includes a heading, a placeholder area, and three buttons at the bottom. The numbered callout 3 points to a Notification message and a Toast message, followed by a Banner at the bottom. The Dialog is shown with a close button, the Notification and Toast include informational icons and close buttons, and the Banner displays a promotional link with a close button._

### Use Cases

#### System / Mandatory

- **System feedback (success, error)** → Notification / Toast
- **Cookies / Privacy notices** → Banner (if navigation can continue without consent) → Dialog (if explicit consent is required before continuing)
- **Urgent notifications (downtime, outages, maintenance)** → Notification (when only informing) → Dialog (when user actions are blocked)
- **Critical announcements (recalls, legal or policy changes)** → Notification (when only informing) → Dialog (when user actions are blocked)

![System / Mandatory](dialog/system-mandatory-40483-6597.png)

_Figure: Examples of components for system and mandatory messages. A dialog on the right with the heading "Cookies help us improve your experience.", the text "By clicking “Accept all,” you agree to the use of cookies as described in our Cookie Policy." and the buttons "Accept all" (primary) and "Manage preferences" (outlined). On the left, a grey info notification "The system will be unavailable on Monday, October 20, from 2:00 PM to 4:00 PM." with a close button, a green success toast "Settings have been saved." with a close button, and a yellow warning notification "Recall notice: Product XY has been recalled. Please visit www.example.com for safety and return details."_

#### Marketing / Engagement

- **Sales & promotions** → Banner
- **Seasonal campaigns** → Banner
- **USPs / Value propositions** → Banner (for general positioning) → Notification (when contextually relevant, e.g., delivery info next to cart price)
- **Newsletter sign-up / Loyalty programs / Referrals** → Banner

![Marketing / Engagement](dialog/marketing-engagement-40483-6611.png)

_Figure: Three full-width banners without close buttons for marketing and engagement. A dark default banner with a mail icon and "Join our Newsletter" with a chevron, an orange highlight banner with a percent icon and "Up to 40% off all Chainsaw models" with a chevron, and a light grey banner with three USPs, each with an icon: "Versandkostenfreie ab 49€", "Lieferung oder Abholung vor Ort" and "30 Tage Rückgaberecht"._

#### Informational

- **Product / feature updates (non-critical)** → Banner
- **Tips, nudges, reminders** → Banner

![Informational](dialog/informational-40483-6619.png)

_Figure: Light grey secondary banner without a close button for informational messages, with a bell icon, the bold text "We’ve just rolled out something new!" followed by "Check out the latest updates and improvements" and a chevron._

## Examples/Variants

### Use for tasks in main flows

The dialog component is suited for tasks (use cases) that are closely connected to the main flow.

**Attention**: The user is limited inside a dialog. If a task is multifaceted, consider a link to a new page instead. Explore the efficiency of a complex user flow containing a dialog through usability testing.

![Use for tasks in main flows](dialog/use-for-tasks-in-main-flows-14943-5492.png)

_Figure: A dialog component used for tasks in main flows, shown in a desktop viewport. It includes a header with a heading "New active time" and a close button, a radio button group with options "Not recurring" and "weekly recurring," two input fields labeled "Date" and "Start time" both with placeholders and default values, another input field labeled "End time" with a default value, a select dropdown labeled "Mowing zone" with the option "Automatic," a warning notification stating "2 mowing jobs per week left," and a footer with two buttons labeled "Add active time" and "Cancel." The dialog is designed to limit the user to a specific task..._

### Common use cases

- Confirmation
- Form to add/edit objects
- Information purposes
- Selection purposes

![Common use cases](dialog/common-use-cases-14713-4655.png)

_Figure: A dialog component used for editing active time, shown in a desktop viewport. This dialog includes a header with the title "Edit active time" and a close button, a form with fields for "Start time," "End time," "Mowing zone," and checkboxes for "Enable instance" and "Enable series." The footer contains three buttons labeled "Save," "Cancel," and "Delete active time." The dialog also shows a warning message indicating "2 mowing jobs per week left." The layout is horizontal with the primary button positioned to the left._

### Immediate response

Dialog component is ideal for:

- Immediate response required
- Confirmation for destructive actions
- Quick interactions

![Immediate response](dialog/immediate-response-14272-47847.png)

_Figure: A dialog component designed for immediate response, featuring a header-dialog with a heading "Leave page?", a close button, and a viewport set to desktop. The body contains a text warning: "Your data will not be saved, and any information you have entered will be lost. This action cannot be undone." The footer-dialog includes two buttons: "Leave page" positioned as primary on the left, and "Cancel" on the right, arranged horizontally for desktop viewport._

### Recommendations for mobile

1. Short copy in forms
1. Optimized and tested content

![Recommendations for mobile](dialog/recommendations-for-mobile-14272-48031.png)

_Figure: A "header-dialog" component with a heading "Update available" and a close button, followed by a text placeholder, and a "footer-dialog" with two buttons: "Update now" and "Remind me later." The layout is horizontal, with the primary button positioned to the left. The example is marked as a "Do" because it follows recommendations for mobile, including short copy in forms and optimized, tested content. The text reads, "A new version of the app is ready. Update now for the latest features and improvements._

### Warning for mobile

1. Avoid scrolling, if possible
1. Avoid small touch targets: Inline links that are placed too close together
1. Avoid data-heavy tasks that might slowly load.

![Warning for mobile](dialog/warning-for-mobile-14741-8353.png)

_Figure: A "Don't" example of a mobile warning dialog component. The dialog includes a header with the text "Heading lorem" and a close button, a body with text and a map image, and a footer with a button labeled "Button". This example is marked as a "Don't" because it includes scrolling content, small touch targets like inline links placed too close together, and potentially data-heavy tasks that might load slowly on mobile devices._

## Building elements

![Building elements](dialog/building-elements-16231-16553.png)

_Figure: The layout of a dialog component for both desktop and mobile views, focusing on the header and footer sections. It shows different arrangements of buttons in the footer, with variations in primary position (left or right) and direction (horizontal or vertical). The buttons are depicted in three different variants: ghost, filled, and outline, all in an enabled state and with specific sizes and alignment settings. The header includes a heading and a close button, with differences in font size between desktop and mobile views._

![Building elements](dialog/building-elements-16231-16688.png)

_Figure: The header-dialog and footer-dialog components with various variants and elements that can be toggled on or off. It displays different configurations for desktop and mobile viewports, including the presence of headings, sublines, close buttons, and button arrangements. Each configuration shows how these elements can be combined, such as showing or hiding headings, sublines, and buttons, and their placement in horizontal or vertical directions with primary positions on the left or right._
