// PKGPATH: gno.land/r/g1jg8mtutu9khhfwc4nxmuhcpftf0pajdhfvsqf5/main

// A shuffler never shows up. After the step's 10 minutes of block time,
// anyone may call Expire and the draw is voided with a plain reason.
package main

import (
	"testing"

	"gno.land/r/g1jg8mtutu9khhfwc4nxmuhcpftf0pajdhfvsqf5/urim"
	"gno.land/r/g1jg8mtutu9khhfwc4nxmuhcpftf0pajdhfvsqf5/urimtest"
)

func main(cur realm) {
	urimtest.Through(cross(cur), "happy6", "mix1-1")
	testing.SkipHeights(60) // 5 minutes
	println(urim.State(1)[:40])
	testing.SkipHeights(70) // past the 10-minute step
	urim.Expire(cross(cur), 1)
	println(urim.Render("1"))
	println(urim.Stats())
}

// Output:
// {"id":1,"title":"Office Crew","budget":"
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
// | Why | timed out in Mix1 waiting for shuffler 2 of 3 |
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
//
// {"completed":0,"people":0,"voided":1,"draws":1}
