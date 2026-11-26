// PKGPATH: gno.land/r/g1jg8mtutu9khhfwc4nxmuhcpftf0pajdhfvsqf5/main

// Shuffler 2 swaps one slot for its own. The realm cannot see it, but the victim phone cannot find its slot in Check and voids: tamper shows.
package main

import (
	"gno.land/r/g1jg8mtutu9khhfwc4nxmuhcpftf0pajdhfvsqf5/urim"
	"gno.land/r/g1jg8mtutu9khhfwc4nxmuhcpftf0pajdhfvsqf5/urimtest"
)

func main(cur realm) {
	urimtest.Through(cross(cur), "swap-slot", "mix1-3")
	println(urim.Render("1"))
	urimtest.Through(cross(cur), "swap-slot", "void-Eli")
	println(urim.Render("1"))
}

var _ = urim.Render

// Output:
// # Urim: Secret Santa for Office Crew
//
// 6 people have joined. Nobody can peek: every phone signs its own moves and a tampered hat cancels the draw.
//
// <gno-button href="http://localhost:3000/d/1" label="View in app" variant="outline" />
//
// | | |
// |---|---|
// | Budget | £20 |
// | Exchange | 18 Dec |
// | Mode | live (10 minutes per step) |
// | Phase | Check: checking tickets |
// | Deadline | 2009-02-13 23:41 UTC (block time) |
//
// ## People
//
// 1. Ada (organiser)
// 2. Bea
// 3. Cai
// 4. Dov · shuffler 3
// 5. Eli · shuffler 1
// 6. Fay · shuffler 2
//
// ## Shuffle turns
//
// - Round 1: ✓ ✓ ✓ (3/3)
// - Round 2: · · · (0/3)
//
// ## Slots in the circle
//
// Each slot gives to the next one, wrapping round. Nobody but its owner knows whose slot is whose.
//
// `83adff` → `3d894d` → `2e9ec8` → `1ef3c9` → `c85c26` → `689b82` → back to the start
//
// ## Checks
//
// - Phones that found their own slot: 0/6
//
// # Urim: Secret Santa for Office Crew
//
// 6 people have joined. Nobody can peek: every phone signs its own moves and a tampered hat cancels the draw.
//
// <gno-button href="http://localhost:3000/d/1" label="View in app" variant="outline" />
//
// | | |
// |---|---|
// | Budget | £20 |
// | Exchange | 18 Dec |
// | Mode | live (10 minutes per step) |
// | Phase | Voided: called off |
// | Why | Eli\: my slot is missing |
//
// ## People
//
// 1. Ada (organiser)
// 2. Bea
// 3. Cai
// 4. Dov · shuffler 3
// 5. Eli · shuffler 1
// 6. Fay · shuffler 2
//
// ## Slots in the circle
//
// Each slot gives to the next one, wrapping round. Nobody but its owner knows whose slot is whose.
//
// `83adff` → `3d894d` → `2e9ec8` → `1ef3c9` → `c85c26` → `689b82` → back to the start
//
// ## Checks
//
// - The draw was called off for everyone. No pairing was revealed.
