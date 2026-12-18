---
id: textarea
title: Textarea
category: component
importNames:
  - DSTextarea
package: "@stihl-design-system/components"
keywords:
  - textarea
  - multiline input
  - form
figmaFile: Core Components
figmaProject: 02. Core Components
figmaFileKey: qXldpLO6gxHJNLdcXIPxYt
figmaNodeId: 4937:4402
figmaVersion: "2434351936498297397"
figmaVersionLabel: DS-519 I Design I Web I Flush alignment standalone links
figmaVersionCreatedAt: 2026-12-18T14:55:45Z
syncedAt: 2026-12-18T15:34:56.076Z
sourceUrl: https://www.figma.com/design/qXldpLO6gxHJNLdcXIPxYt?node-id=4937-4402
---

# Textarea

## Textarea

Overview:

- Use for multi-line text input, suitable for longer responses, comments, or descriptions.

![Textarea](textarea/textarea-5145-19065.png)

_Figure: A Textarea component in a UI design system, showing various states and sizes. It includes two main sizes: Size Medium and Size Small, and states such as Default, Hover, Focus, Near limit, Limit reached, Disabled, and Read-only. The component features a Label, an Input field with a character count, and system feedback messages for error and warning types. The character count indicates the number of characters entered out of the total allowed. The system-feedback messages are shown for invalid inputs, with "is invalid" indicating an error state. The figure illustrates the layout and appearance of the Textarea component under different conditions and interactions._

### Further guidelines

[Storybook documentation](https://main--63440bbb95889041542a5ba3.chromatic.com/?path=/docs/components-textarea--documentation&globals=backgrounds.name:!undefined;backgrounds.value:!undefined)

### Related elements

[Input Text](https://www.figma.com/design/qXldpLO6gxHJNLdcXIPxYt?node-id=1591-2)

### Contribute

Contribute to improving this component by sharing your feedback, asking questions, or suggesting features [here](https://www.figma.com/design/lLmw7PfIdKjFG4uT3B2Hyj/Onboarding-%F0%9F%93%96?node-id=446-868&t=zKmRu4kAkxMeRDmK-4).

## Formatting and Construction

### Anatomy

1. **Label** Communicate to the user, what input is needed.
1. **Text area** The area where the user enters the input.
1. **User input text** Data, entered by the user
1. **Character count/limit (optional)** Counter that shows current character count and the character limit for the text area
1. **Hint (optional)** Short copy that provides guidance and context.
1. **Info Button (optional)** Can be used to trigger a popover with additional information
1. **System feedback** Messages that communicate the current input state. Info and warning messages apply only when a character limit is set. **a) Info (optional):** may appear when less than 20% of the character limit remains, before the limit is reached. **b)** **Warning:** always appears when the character limit is reached. **c)** **Error:** appears on submission if a required field is empty, with or without a character limit.

![Anatomy](textarea/anatomy-8859-463.png)

_Figure: The anatomy of a Textarea component in various states and configurations. The numbered callouts point to the following elements: 1 points at the Label, 2 points at the Character count/limit, 3 points at the Text area, 4 points at the Character count/limit, 5 points at the Hint, and 6 points at the Info Button. The figure demonstrates different states of the Textarea, including enabled, near limit, and limit reached, as well as optional elements like the Hint, Info Button, and System feedback messages. The measurements refer to the character count and limit for the Textarea._

### Sizing

#### Minimum height and width

- Minimum height: 96px
- Minimum width: 288px

![Minimum height and width](textarea/minimum-height-and-width-8859-479.png)

_Figure: Medium textarea with Label, "Input" text and "0/100" counter, with measurements showing the minimum height of 96px (vertical, at the right of the field) and the minimum width of 288px (horizontal, below the field)._

#### Maximum width

The width of a text area field is determined by the container it is placed in. This should ideally be the “[content area narrow](https://www.figma.com/design/HHM9B6UjMStGLxMf6loNLn/DS-945-Grid-Optimisations-%7C-Design?node-id=1-857&t=FFOFP94g90gl91Ko-4)” defined within the grid layout.

While the text area can adjust to fit its container, we recommend not exceeding a maximum width of 544px (matching the [maximum text width](https://www.figma.com/design/pQUiJaNuWrGzPaeMrEHf6N/DS-1117-Design-%7C-34em?node-id=2645-515)) for better scanability and readability. This width should be set on a [fieldset](https://www.figma.com/design/Ie2r0R9QwjEc7O3nrFbXhV/Web-Pattern-Library?node-id=8-154) or container itself.

In the Figma component, the maximum width is set to the recommended 544px. ([Link to calculation](https://www.figma.com/design/pQUiJaNuWrGzPaeMrEHf6N/DS-1117-Design-%7C-34em?node-id=2645-515))

![Maximum width](textarea/maximum-width-30568-8898.png)

_Figure: Two textareas (Label, "Input", "0/100") inside a "Content area Narrow" container. In the first the field fills the container width; in the second the container is wider than the field, and the field stays at the "recommended max. width 544px" while "Container Width" extends beyond it._

![Maximum width](textarea/maximum-width-8859-525.png)

_Figure: Don't example: a medium textarea (Label, "Input", resize handle, counter "0/100") stretched across the full width of the 12-column main grid. The textarea should not span the whole main grid area; it belongs in the content area narrow and should not exceed the recommended maximum width of 544px, for better scanability and readability._

## Content and Assets

### Required and optional indicators

In order to communicate which fields are required to the user an asterisk **(1)** is shown next to the label. When using the code component the asterisk will be shown automatically when input is set to required.

Optional areas are marked with the word “(optional)”, after the label **(2)**. In most cases, this has to be added manually in the Content Management System.

![Required and optional indicators](textarea/required-and-optional-indicators-8859-2884.png)

_Figure: Two textarea components, both in a medium size, enabled state, and not marked as invalid. The first textarea has a label "Label \*" with an asterisk indicating it is required, and the second textarea has a label "Label (optional)" indicating it is not required. Each textarea includes an input field, a resize handle, and a counter showing "0/100". Callout 1 points to the asterisk next to the first label, and callout 2 points to the word "(optional)" following the second label._

### Info Button

A button to trigger a popover can be placed next to input or select labels to provide **additional contextual information.**

Popover content should be **limited to supplementary, non-critical information** — for example, brief explanations, examples, or guidance that supports user understanding without being essential for task completion.

![Info Button](textarea/info-button-40251-50514.png)

_Figure: Medium textarea with the label "Label", an info button next to it (hovered with a pointer cursor), the placeholder "Input", a resize handle and the counter "0/100". Above the info button an open white popover with the text "You will usually find the Machine Number in the location shown in the illustrations" shows two line drawings of a STIHL engine unit and a trimmer, each with a leader line to a placeholder machine number "xxxxxxxxx"._

**Don’t use the popover for critical or required information**, use the hint instead as critical information should net be hidden

For mor Guidance on this topic see the [Popover documentation](https://www.figma.com/design/qXldpLO6gxHJNLdcXIPxYt?node-id=35223-10505)

![Info Button](textarea/info-button-40251-50533.png)

_Figure: Don't example: a medium textarea with the label "Label", an info button (hovered), the placeholder "Input", a resize handle and the counter "0/100", with a small white popover above the info button containing only the placeholder text "xxxx". This is wrong because the popover must not hold critical or required information; use the hint instead._

## Behavior

### Character count

Some text areas need a character limit. These indicators are displayed at the bottom right. When typing, the indicator counts the number of characters being used. **(1)**

When less than 20% of the character limit remains, an optional info message can be displayed. **(2)**

When reaching the maximum number of usable characters, a warning message about the character limit is shown, and it is not possible to enter any more characters. **(3)** If the text area is required and the user tries to submit the form without entering any text, the field becomes invalid and an error feedback message is displayed. **(4)**

![Character count](textarea/character-count-5145-19986.png)

_Figure: Four variants of a textarea component with character count indicators in the bottom right corner. Each measurement refers to the number of characters used out of the total limit. Callout 1 points to a textarea with 39 characters used, callout 2 points to a textarea with an info message indicating less than 20% of characters left, callout 3 points to a textarea at the character limit with a warning message, and callout 4 points to a required textarea with an error message for being empty. The example is marked as a "Do" example, showing correct usage of character count indicators and feedback messages._

### Scaling the area

The text area can have a fixed hight or can be used dynamically and scale with the content or user input.

1. **automatic**
1. **manual**

![Scaling the area](textarea/scaling-the-area-8300-14366.png)

_Figure: Two variants of a text-area-medium component, both in an enabled state and with no validation errors. The first variant has a fixed height, while the second variant includes a resize handle allowing dynamic scaling with content or user input. Callout 1 points to the fixed-height text area, and callout 2 points to the text area with the resize handle. Each text area includes a Label, an Input field, and a counter showing "0/100"._

**Automatic**

The text area grows automatically in height when entering the input. **(1)** If the area grows the initial state should be at least the minimum height. The text area should stop growing when reaching the maximum size. **(2)**

![Scaling the area](textarea/scaling-the-area-8861-678.png)

_Figure: A textarea component with two examples of scaling behavior. The first callout points to a textarea that grows automatically with user input, starting from a minimum height and stopping at a maximum size. The second callout shows a textarea that has reached its maximum height, as indicated by the counter "196/200". Both textareas have a label "Label" and a character counter at the bottom right corner._

### Overflow

More characters than max height requires a (native) scroll bar to be shown in the text area

![Overflow](textarea/overflow-8861-740.png)

_Figure: A text-area-medium component with the Label "Label" and a text input containing placeholder text. The text area is in an enabled state and shows a scroll bar because the text exceeds the maximum height, with a counter indicating "196/200" characters used out of the maximum allowed. The scroll bar allows users to navigate through the overflowing text._
