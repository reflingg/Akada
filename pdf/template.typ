// Bookwise PDF design. build.py writes one .typ file per topic that imports this file
// and calls `note.with(...)`. Colours and fonts match the app.
#import "@preview/mitex:0.2.6": mi, mitex

#let green = rgb("#1f4d3a")
#let green-tint = rgb("#e3ebe2")
#let marker = rgb("#f3cd4f")
#let marker-tint = rgb("#fbefc0")
#let pen = rgb("#b8321f")
#let pen-tint = rgb("#f6e0d9")
#let paper = rgb("#f4efe4")
#let ink = rgb("#1c1b18")
#let ink-2 = rgb("#5d574c")
#let rule = rgb("#dcd2bf")

#let serif = "Fraunces"
#let sans = "IBM Plex Sans"
#let mono = "IBM Plex Mono"

// The logo mark, same drawing as icons/mark.svg.
#let mark(size) = image(bytes(
  "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 512 512'><rect width='512' height='512' rx='116' fill='#1f4d3a'/><path d='M258 258 A68 68 0 0 0 258 122 H166 V394 H278 A68 68 0 0 0 278 258' fill='none' stroke='#f4efe4' stroke-width='60' stroke-linecap='round' stroke-linejoin='round'/><rect x='146' y='233' width='168' height='50' rx='10' fill='#f3cd4f' transform='rotate(-7 230 258)'/></svg>",
), format: "svg", width: size)

#let kicker(body) = text(font: mono, weight: 500, size: 7.5pt, tracking: 0.08em, fill: ink-2, upper(body))

// Boxes: > [!TYPE] Title in the notes.
#let boxes = (
  DEF: ("Definition", green, green-tint),
  KEY: ("Key idea", ink, marker-tint),
  EXAMPLE: ("Worked example", green, white),
  TIP: ("Tip", green, green-tint),
  MISTAKE: ("Common mistake", pen, pen-tint),
  EXAM: ("Exam focus", ink, marker-tint),
  ANSWERS: ("Answers", ink-2, paper),
)

#let callout(kind, title: none, body) = {
  let (label, accent, bg) = boxes.at(kind)
  block(
    width: 100%,
    fill: bg,
    stroke: (left: 3pt + accent, rest: if bg == white { 0.75pt + rule } else { none }),
    radius: (right: 4pt),
    inset: (left: 14pt, right: 14pt, top: 11pt, bottom: 12pt),
    breakable: true,
    {
      // Sticky: the label and title never sit alone at the bottom of a page.
      block(sticky: true, below: 10pt, {
        text(font: mono, weight: 500, size: 7.5pt, tracking: 0.08em, fill: accent, upper(label))
        if title != none {
          v(2pt)
          text(font: serif, weight: 600, size: 12pt, title)
        }
      })
      set par(spacing: 0.9em)
      body
    },
  )
}

#let display-math(src) = block(width: 100%, above: 1em, below: 1em, align(center, mitex(src)))

#let note(course: "", course-title: "", topic: "", school: "", body) = {
  set document(title: course + " · " + topic, author: "Bookwise")
  set page(
    paper: "a4",
    margin: (x: 22mm, top: 22mm, bottom: 24mm),
    header: context if counter(page).get().first() > 1 {
      set text(font: mono, size: 7.5pt, fill: ink-2)
      grid(columns: (1fr, auto), align: (left, right), upper(course + " · " + topic), upper("Bookwise"))
      v(-4pt)
      line(length: 100%, stroke: 0.5pt + rule)
    },
    footer: context {
      set text(font: mono, size: 7.5pt, fill: ink-2)
      grid(
        columns: (1fr, auto),
        align: (left, right),
        upper("Study wise · bookwise"),
        counter(page).display("1 / 1", both: true),
      )
    },
  )
  set text(font: sans, size: 10.5pt, fill: ink, lang: "en", region: "gb")
  set par(justify: false, leading: 0.68em, spacing: 1.05em)
  set list(indent: 4pt, body-indent: 7pt, marker: text(fill: green, sym.bullet))
  set enum(indent: 4pt, body-indent: 7pt, numbering: n => text(font: mono, weight: 500, size: 9pt, fill: green, str(n) + "."))
  set table(stroke: 0.5pt + rule, inset: 7pt)
  show table.cell.where(y: 0): set text(weight: 600)
  show table: set text(size: 9.5pt)
  show math.equation: set text(size: 10.5pt)
  show strong: set text(weight: 600)

  show heading.where(level: 2): it => {
    v(1.1em)
    block(below: 0.8em, {
      text(font: serif, weight: 600, size: 17pt, fill: ink, it.body)
      v(-6pt)
      box(width: 36pt, height: 3.5pt, fill: marker, radius: 1pt)
    })
  }
  show heading.where(level: 3): it => block(above: 1.3em, below: 0.7em, text(font: serif, weight: 600, size: 13pt, fill: green, it.body))

  // Title block
  grid(columns: (auto, 1fr), column-gutter: 8pt, align: horizon,
    mark(20pt), text(font: serif, weight: 600, size: 13pt, "bookwise"))
  v(26pt)
  kicker(course + " · " + course-title)
  v(6pt)
  text(font: serif, weight: 600, size: 30pt, hyphenate: false, topic)
  v(2pt)
  box(width: 64pt, height: 5pt, fill: marker, radius: 1.5pt)
  v(8pt)
  text(size: 9.5pt, fill: ink-2, school)
  v(18pt)

  body

  v(2em)
  line(length: 100%, stroke: 0.5pt + rule)
  text(size: 8.5pt, fill: ink-2)[These notes are a study guide. Always check them against your lecturer's course outline and notes. Found a mistake? Tell us in the app.]
}
