// PKGPATH: gno.land/r/g1jg8mtutu9khhfwc4nxmuhcpftf0pajdhfvsqf5/main

// The last shuffler of round one duplicates a slot. The realm voids the draw.
package main

import (
	"gno.land/r/g1jg8mtutu9khhfwc4nxmuhcpftf0pajdhfvsqf5/urim"
	"gno.land/r/g1jg8mtutu9khhfwc4nxmuhcpftf0pajdhfvsqf5/urimtest"
)

func main(cur realm) {
	urimtest.Through(cross(cur), "dup-slot", "mix1-3")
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
// | Why | Mix1 turn 3\: a slip is duplicated |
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
// ## Checks
//
// - The draw was called off for everyone. No pairing was revealed.
