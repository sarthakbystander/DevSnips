# Analytics Card

Explore visitor trends across 7, 30, or 90 days. The amber readhead stays anchored to the measured value; the pin is the reading to return to.

## Usage

```bash
npx devsnips add Tailwind/Components/Cards/analytics-card
```

Copy `code.html` into a Tailwind project, or open `preview.html`. Replace the sample `visits` array and summaries with your own reporting data. The 90-day view groups three days per bar.

## Interaction

- Hover or drag across the plot to inspect a date. Release inside to pin it; release outside, cancel a touch, or press Escape to return to the pin.
- Tab into the plot. Use Left/Right or Home/End to inspect, Enter or Space to pin. One bar is in the tab order. Left/Right follow physical direction in RTL.
- The period selector keeps the latest bucket selected. The previous readhead launches a brief amber reveal through the measured old/new bar silhouettes. The reported totals and labels always use the actual selected data. A second period choice starts from the currently visible transfer, and inspecting the chart interrupts it immediately.
- Reduced motion and forced colors skip the optical transition and place the readhead and bars directly. The pin, date, and visitor total remain available without animation or colour.

No charting or animation dependency. The component uses Tailwind CSS and scoped inline JavaScript.
