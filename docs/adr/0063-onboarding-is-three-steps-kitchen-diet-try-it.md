# Onboarding is three steps: Kitchen, Diet, Try it

- Status: Accepted
- Date: 2026-12-26
- Topic: [docs/design.md#the-setup-sheet](../design.md#the-setup-sheet)

## Decision

The three onboarding steps — **Kitchen**, **Diet**, **Try it** — are one sheet, not three screens: the same frame, the same shelf label, the same two-column grid, the same close, the same actions. Kitchen merges the old Devices and Staples sheets, and the Cooking-state page is gone (14 Dec 2026): two of the four steps were configuration nobody could act on, and the third explained a badge instead of letting the Cook press it.

- **Two columns, and the right one is named for its job.** Left is the setting; right is **"What it changes"**. Every note under it answers *what happens if I set this*, so "What it does" is retired (26 Nov 2026) and the one header is used across Kitchen, Diet and Try it.
- **A legend marks a change of class; a rule marks a group.** Covered by [theme.md § Dividers](../theme.md#dividers): the catalogue runs under one legend with its sub-heads inside it, and "Your own" takes its own legend because it is a different kind of thing.
- **The close recaps the settings, and carries a plate only when there is arithmetic.** The Diet sheet's plate multiplies servings by kcal; Kitchen and Try it have nothing to add up, so they end on the recap alone with the actions beneath. A plate without a sum is a claim the sheet cannot make.
- Boards on `onboarding.canvas`, one per step and its phone cut: Kitchen `#var_kitchen3` and `#var_kitchen375`, Diet `#var_diet3` and `#var_diet375`, Try it `#var_tryit` and `#var_tryit375`. The six earlier step boards (`var_devices`, `var_staples`, `var_cookingstate`, `var_sumrecut`, `var_dietphone375`, `var_staplesphone375`) were archived and deleted from the canvas on 14 Dec 2026.
