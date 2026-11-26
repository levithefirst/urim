// PKGPATH: gno.land/r/g1jg8mtutu9khhfwc4nxmuhcpftf0pajdhfvsqf5/main

// A voided draw is restarted: a fresh draw is created and a participant of the old one links it.
package main

import (
	"gno.land/r/g1jg8mtutu9khhfwc4nxmuhcpftf0pajdhfvsqf5/urim"
	"gno.land/r/g1jg8mtutu9khhfwc4nxmuhcpftf0pajdhfvsqf5/urimtest"
)

func main(cur realm) {
	urimtest.Through(cross(cur), "restart", "relink")
	println(urim.Render("1"))
	println(urim.Render(""))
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
// | Why | Eli\: my slot is missing |
// | Fresh draw | [#2](/r/g1jg8mtutu9khhfwc4nxmuhcpftf0pajdhfvsqf5/urim:2) |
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
//
// # Urim: Secret Santa nobody can peek at
//
// Draw Secret Santa names online so nobody, not even the organiser, can peek or rig who gets whom.
//
// <gno-button href="http://localhost:3000" label="Start a draw on your phone" />
//
// ## Open draws
//
// - [Office Crew again](/r/g1jg8mtutu9khhfwc4nxmuhcpftf0pajdhfvsqf5/urim:2) · 0 people · open for joining
//
// ## Counter
//
// | Draws completed | People | Voided |
// |---|---|---|
// | 0 | 0 | 1 |
