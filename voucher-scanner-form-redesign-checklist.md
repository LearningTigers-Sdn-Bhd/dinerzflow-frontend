# Voucher Scanner Form Redesign Checklist

## Scope Lock

- [ ] Keep step flow: `selection -> scan/manual -> details -> confirm`
- [ ] Keep business logic unchanged (verify, calculate, redeem, invalidate queries)
- [ ] Use `Confirm` label for confirm CTA in both inline and modal variants
- [ ] Keep scanner square on all breakpoints

## Shared Footer Architecture

- [ ] Create shared footer component in `src/features/vouchers/form/steps/step-actions-footer.tsx`
- [ ] Centralize action visibility, labels, disabled states, and callbacks by `step + variant`
- [ ] Support steps: `selection`, `scan`, `manual`, `details`, `confirm`
- [ ] Keep component presentational and callback-driven

## Modal Variant Requirements

- [ ] `selection` step: full-width `Cancel`
- [ ] `scan | manual` steps: full-width `Back to Options`
- [ ] `details` step: 2-column `Reset | Next`
- [ ] `confirm` step: 2-column `Back | Confirm`
- [ ] No duplicate step-local action rows in modal content

## Inline Variant Redesign

### Selection Step

- [ ] Use split layout for options (scan vs code) with clear hierarchy

### Scan Step

- [ ] Desktop layout: two-column card (`scanner | tips banner`)
- [ ] Mobile/tablet layout: stacked (`scanner` then `tips banner`)
- [ ] Keep `Upload Image` below scanner (inside scanner component)
- [ ] Remove external duplicate action row outside scanner
- [ ] Add inline step footer under scan card
- [ ] Left action: `Back to Options`
- [ ] Right action (conditional):
  - [ ] `Scan Another` for `limit_reached`
  - [ ] `Try Again` for generic retry state
  - [ ] Hidden in normal scanning state

### Code Step

- [ ] Keep OTP auto-verify on 8 digits
- [ ] Show only `Back to Options` action for inline

### Details Step

- [ ] Move actions into card footer with justify-between on desktop
- [ ] Actions: `Reset | Next`
- [ ] Stack full-width buttons on mobile/tablet
- [ ] Keep `Next` disabled logic for non-free-item vouchers when OTA <= 0

### Confirm Step

- [ ] Move actions into card footer with justify-between on desktop
- [ ] Actions: `Back | Confirm`
- [ ] Stack full-width buttons on mobile/tablet
- [ ] Keep submit loading/disabled protections

## Progress Indicator

- [ ] Redesign stepper to progress-bar style with stage text
- [ ] Maintain stage mapping:
  - [ ] Verify stage for `selection | scan | manual`
  - [ ] Amount stage for `details`
  - [ ] Confirm stage for `confirm`

## Error and Feedback

- [ ] Keep both toast and inline error feedback
- [ ] Preserve scanner error overlay behavior
- [ ] Ensure retry actions map to scan error state correctly

## Success Behavior

- [ ] Inline: show success state, then auto-reset to selection
- [ ] Modal: keep close-on-success behavior

## Regression and QA

- [ ] No duplicate footer buttons in any step/variant
- [ ] Variant parity: modal unchanged except centralized shared action logic
- [ ] Responsive checks (desktop/tablet/mobile)
- [ ] Scanner remains square and usable on all viewports
- [ ] Run `bun run typecheck`
- [ ] Run `bun run check` (biome)

## Suggested File Touchpoints

- [ ] `src/features/vouchers/form/scan-voucher-form.tsx`
- [ ] `src/features/vouchers/form/steps/step-actions-footer.tsx` (new)
- [ ] `src/features/vouchers/form/steps/scan-step.tsx`
- [ ] `src/features/vouchers/form/steps/manual-step.tsx`
- [ ] `src/features/vouchers/form/steps/details-step.tsx`
- [ ] `src/features/vouchers/form/steps/confirm-step.tsx`
- [ ] `src/features/vouchers/form/steps/progress-stepper.tsx`
