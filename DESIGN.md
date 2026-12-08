---
name: Piotr Deszyński
description: Many streams bent toward one direction by one dark mass.
colors:
  ground: "#232b28"
  mass: "#080a09"
  trail: "#dfe6e1"
  blue: "#5b9dff"
  red: "#f0503c"
  white: "#ffffff"
  field-line: "#8f9993"
  disabled: "#7d8681"
  error-text: "#ff8a7a"
  header-shade: "#141917"
typography:
  display:
    fontFamily: "Hanken Grotesk Variable, sans-serif"
    fontSize: "clamp(3rem, 6.2vw, 6rem)"
    fontWeight: 300
    lineHeight: 1
    letterSpacing: "-0.035em"
  headline:
    fontFamily: "Hanken Grotesk Variable, sans-serif"
    fontSize: "clamp(2.5rem, 5vw, 4.75rem)"
    fontWeight: 300
    lineHeight: 1
    letterSpacing: "-0.035em"
  title:
    fontFamily: "Hanken Grotesk Variable, sans-serif"
    fontSize: "clamp(1.75rem, 2.6vw, 2.5rem)"
    fontWeight: 300
    lineHeight: 1.1
  title-row:
    fontFamily: "Hanken Grotesk Variable, sans-serif"
    fontSize: "clamp(1.5rem, 2.4vw, 2.25rem)"
    fontWeight: 300
    lineHeight: 1.15
  lead:
    fontFamily: "Hanken Grotesk Variable, sans-serif"
    fontSize: "clamp(1.125rem, 1.5vw, 1.375rem)"
    fontWeight: 400
    lineHeight: 1.5
  body:
    fontFamily: "Hanken Grotesk Variable, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 400
    lineHeight: 1.6
  article-title:
    fontFamily: "Hanken Grotesk Variable, sans-serif"
    fontSize: "clamp(2.25rem, 5vw, 4rem)"
    fontWeight: 300
    lineHeight: 1.05
    letterSpacing: "-0.035em"
  article-subhead:
    fontFamily: "Hanken Grotesk Variable, sans-serif"
    fontSize: "1.5rem"
    fontWeight: 300
    lineHeight: 1.15
    letterSpacing: "-0.02em"
  code:
    fontFamily: "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace"
    fontSize: "0.9375rem"
    fontWeight: 400
    lineHeight: 1.55
  code-narrow:
    fontFamily: "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.55
  control:
    fontFamily: "Hanken Grotesk Variable, sans-serif"
    fontSize: "1.25rem"
    fontWeight: 600
  nav:
    fontFamily: "Hanken Grotesk Variable, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
rounded:
  none: "0"
spacing:
  edge: "clamp(1.25rem, 3.4vw, 4rem)"
  section-top: "7rem"
  section-bottom: "4rem"
  stack: "1.5rem"
  stack-lg: "2rem"
  measure: "42rem"
  code-max: "76rem"
components:
  button-primary:
    backgroundColor: "{colors.red}"
    textColor: "{colors.mass}"
    typography: "{typography.control}"
    rounded: "{rounded.none}"
    padding: "0.9rem 1.75rem"
  button-primary-hover:
    backgroundColor: "{colors.white}"
    textColor: "{colors.mass}"
  button-primary-active:
    backgroundColor: "{colors.blue}"
  button-primary-disabled:
    backgroundColor: "{colors.disabled}"
  button-outline:
    textColor: "{colors.trail}"
    typography: "{typography.nav}"
    rounded: "{rounded.none}"
    padding: "0.3rem 0.75rem"
  button-outline-hover:
    backgroundColor: "{colors.trail}"
    textColor: "{colors.mass}"
  code-block:
    backgroundColor: "{colors.mass}"
    textColor: "{colors.trail}"
    typography: "{typography.code}"
    rounded: "{rounded.none}"
    padding: "1.25rem 1.5rem"
  input:
    backgroundColor: "transparent"
    textColor: "{colors.white}"
    rounded: "{rounded.none}"
    padding: "0.6rem 0"
---

# Design System: Piotr Deszyński

## Overview

**Creative North Star: "Gravity Field"**

Many thin trails cross a green-gray space and bend around a matte black mass. The mass is one accountable person; the trails are agents. On the landing page the field fills the viewport behind everything and changes its physics per section, so motion carries meaning. On the blog it shrinks to a few trails in the margins, because there the writing leads.

Over that movement sits a quiet, adult layer: large light type, square controls, few words. Text is level and still once read. No illustration, mascots, terminal costume or neon glow.

**Key Characteristics:**
- One fixed canvas field: full size on the landing page, margins only on the blog
- Flat black circles as the only solid form
- Light Hanken Grotesk at large sizes
- Square controls, no cards, no shadows
- The cursor pulls the field

## Colors

Dark and slightly green, with two saturated streams running through pale ones.

### Primary
- **Signal Red** (`red`): the main action button, text caret, invalid field line, and the rarest trails. In a process scene, red means rejected work burning out.

### Secondary
- **Stream Blue** (`blue`): about one trail in nine, focus outlines, selection, and the pressed button.

### Neutral
- **Field Ground** (`ground`): the page and the veils behind text.
- **Matte Mass** (`mass`): the circles, text on bright controls, and the black that takes over at contact.
- **Pale Trail** (`trail`): most trails (55% opacity) and body text; at 30% opacity, divider lines.
- **White** (`white`): headings, lead text, labels, hovered text.
- **Support** (`field-line`, `disabled`, `error-text`, `header-shade`): input underline and code comments, disabled button, field errors, the dark behind the header.

### Named Rules
**The One Red Control Rule.** Red fill belongs to the action that leads to contact; every other control is outlined or plain text.

## Typography

**Display and Body Font:** Hanken Grotesk Variable (with sans-serif)
**Code Font:** the system monospace

**Character:** One family for everything but code; size and weight do all the work. Light and tight when large, regular and open when read.

### Hierarchy
- **Display** (300): the hero statement, two lines, white.
- **Headline** (300): section headings, white, balanced wrapping.
- **Title** (300) and **Title Row** (300, 500 when open): step names and accordion rows.
- **Lead** (400): one white paragraph after a heading, at most 34em.
- **Body** (400): pale trail color, 22em to 36em.
- **Control** (600): primary button text. Inputs use the same size at 400.
- **Article Title** (300): the heading of a blog page. Inside a post, sections use Title, then **Article Subhead** (300), then 1.25rem at 500.
- **Code** (400): code only, never as a technical costume. Code Narrow below 760px.
- **Nav** (400): header links and the motion button. The name is 1.25rem.

### Named Rules
**The Settle Level Rule.** Section headings may arrive bent along a curve, letter by letter (1.8s), but always end perfectly level. The hero statement never moves.

## Layout

Sections are at least one viewport tall with a fluid side margin (`spacing.edge`). Text takes one side and the mass takes the other: 44rem hero, 40rem list, 36rem right-aligned about. The process section pins for 280vh while four columns light up in turn. Contact is two columns with the form capped at 34rem.

Blog pages are one centered container (`spacing.code-max` plus side margins). Text holds to `spacing.measure`; code starts on the same left edge and may run to the full container, so the right side stays open for trails.

Below 760px, landing page navigation keeps only the contact link and motion button, and columns stack. The mass moves above the text; in the process section the stream runs down the right and text keeps 62% width. Below 640px viewport height, pinning is off. Blog code runs edge to edge.

## Elevation & Depth

No shadows. Depth has three layers: trails, black masses over them, then text. Text stays readable through a veil: a blurred ground-colored wash (90% opacity, 28px blur) that fades toward the mass. The fixed header uses a dark top gradient, solid behind the links on the blog because code scrolls underneath. Contact text carries the black of the mass as its own veil.

### Named Rules
**The Veil Rule.** Long text over dense trails gets a soft ground-colored veil with no visible edge. Never a bordered or filled panel. Code is the one exception: it sits on flat black.

**The Matte Rule.** Masses are flat black discs: no rim, halo, gradient or glow.

**The Clear Column Rule.** No trail is ever drawn in a post's text column. Trails keep 48px away, and a margin narrower than 72px gets none.

## Shapes

Two forms only: perfect circles for mass, square corners for controls. Lines are 1px; the accordion plus is drawn at 2px. Trails are 0.8px pale and about 1.5px colored.

## Components

### Buttons
Solid and plain.
- **Primary:** square, red, near-black text.
- **Hover / Active / Disabled:** white with slightly opened letter spacing; blue; gray with a wait cursor.
- **Outline:** 1px current-color border, fills pale on hover. Used for Pause / Play motion.
- **Focus:** 2px blue outline, 4px offset, on everything focusable.

### Inputs / Fields
- **Style:** no fill of its own over the contact black, single bottom line, no side padding, visible white label above.
- **Focus:** blue line plus 2px blue outline, 2px offset.
- **Error:** red line with a light red message below. First invalid field takes focus.

### Navigation
Fixed header: name left, plain links right, underlined on hover.

### Accordion
Hairline-separated rows with a drawn plus that becomes a minus. Hover slides the row 0.75rem. One row open at a time; hovering, focusing or opening a row moves the field's main mass.

### Post List
Hairline-separated rows: Title Row link, date, one-line description. The link underlines on hover.

### Code Block
Flat black, square, syntax colored.
- **Width:** at least the text measure, growing to fit its longest line up to the container.
- **Long lines:** wrap from 760px up. Below that the block scrolls sideways, with a pale fade on the side that has more.

### Margin Field
The Gravity Field at reading volume, blog only.
- **Trails:** thin and slow, curving down the margins at 34% opacity (70% colored).
- **Mass:** one 9px-radius disc in the right margin that sinks with reading progress; trails part around it.
- **Interaction:** the pointer pulls within 130px. No shock, no launch.
- **Stillness:** reduced motion or Pause freezes it. With no usable margin, as on phones, there is no field and no motion button.

### Gravity Field
- **Scenes:** bend around a mass; split into lanes, burn rejects and merge; pull to one of four wells; steady orbit; collapse into black. Scroll blends between them.
- **Interaction:** the pointer pulls within 260px; pressing sends a shock outward; a sent form launches pale and blue streaks from its button.
- **Easing:** interface motion uses one long ease-out, 0.3s to 1.8s.
- **Stillness:** reduced motion or Pause replaces the animation with a still drawing of each scene. Without scripts, a static SVG stands in.

## Do's and Don'ts

### Do:
- **Do** give each new section its own field behavior that says what the section says.
- **Do** keep the mass and the text on opposite sides.
- **Do** let the writing lead on the blog; its field stays small and in the margins.
- **Do** keep a visible pause control and a drawn still for every scene.
- **Do** keep most trails pale; blue and red stay the minority.

### Don't:
- **Don't** use the field as decoration with no link to the content.
- **Don't** add cards, rounded controls, shadows or glow.
- **Don't** add illustration, mascots or terminal styling.
- **Don't** leave text tilted, curved or moving once it has settled.
