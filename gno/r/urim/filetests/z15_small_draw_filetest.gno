// PKGPATH: gno.land/r/g1jg8mtutu9khhfwc4nxmuhcpftf0pajdhfvsqf5/main

// Three people: everyone shuffles, one circle of three.
package main

import (
	"gno.land/r/g1jg8mtutu9khhfwc4nxmuhcpftf0pajdhfvsqf5/urim"
	"gno.land/r/g1jg8mtutu9khhfwc4nxmuhcpftf0pajdhfvsqf5/urimtest"
)

func main(cur realm) {
	urimtest.Through(cross(cur), "happy3", "reveal-Cat")
	println(urim.Render("1"))
}

var _ = urim.Render

// Output:
// # Urim: Secret Santa for Office Crew
//
// 3 people have joined. Nobody can peek: every phone signs its own moves and a tampered hat cancels the draw.
//
// <gno-button href="http://localhost:3000/d/1" label="View in app" variant="outline" />
//
// | | |
// |---|---|
// | Budget | £20 |
// | Exchange | 18 Dec |
// | Mode | live (10 minutes per step) |
// | Phase | Revealed: everyone has their name |
//
// ## People
//
// 1. Ann (organiser) · shuffler 1
// 2. Ben · shuffler 2
// 3. Cat · shuffler 3
//
// ## Shuffle turns
//
// - Round 1: ✓ ✓ ✓ (3/3)
// - Round 2: ✓ ✓ ✓ (3/3)
//
// ## Slots in the circle
//
// Each slot gives to the next one, wrapping round. Nobody but its owner knows whose slot is whose.
//
// `ed9b71` → `ca31b4` → `23f3f2` → back to the start
//
// ## Checks
//
// - Every phone found its own slot: ✓
// - One slip for every slot: ✓
// - Phones that opened a genuine slip: 3/3
