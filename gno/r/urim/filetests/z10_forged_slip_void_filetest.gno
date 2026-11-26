// PKGPATH: gno.land/r/g1jg8mtutu9khhfwc4nxmuhcpftf0pajdhfvsqf5/main

// The last shuffler of round two replaces a slip with one it wrote. The realm sees one slip per slot, but the Santa phone finds the signature does not come from the next slot and voids.
package main

import (
	"gno.land/r/g1jg8mtutu9khhfwc4nxmuhcpftf0pajdhfvsqf5/urim"
	"gno.land/r/g1jg8mtutu9khhfwc4nxmuhcpftf0pajdhfvsqf5/urimtest"
)

func main(cur realm) {
	urimtest.Through(cross(cur), "forge-slip", "mix2-3")
	urimtest.Through(cross(cur), "forge-slip", "void-Fay")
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
// | Phase | Voided: called off |
// | Why | Fay\: my slip is missing or duplicated |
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
// `3bc451` → `83adff` → `3d894d` → `2e9ec8` → `c85c26` → `689b82` → back to the start
//
// ## Checks
//
// - The draw was called off for everyone. No pairing was revealed.
