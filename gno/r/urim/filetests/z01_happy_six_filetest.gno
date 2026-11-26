// PKGPATH: gno.land/r/g1jg8mtutu9khhfwc4nxmuhcpftf0pajdhfvsqf5/main

// A full six-person draw, every phase, with real signatures and onions.
package main

import (
	"gno.land/r/g1jg8mtutu9khhfwc4nxmuhcpftf0pajdhfvsqf5/urim"
	"gno.land/r/g1jg8mtutu9khhfwc4nxmuhcpftf0pajdhfvsqf5/urimtest"
)

func show(label string) {
	println("=== " + label)
	println(urim.Render("1"))
}

func main(cur realm) {
	urimtest.Through(cross(cur), "happy6", "join-Fay")
	show("Join")
	urimtest.Through(cross(cur), "happy6", "lock")
	urimtest.Through(cross(cur), "happy6", "ready-Cai")
	show("Locked, half checked in")
	urimtest.Through(cross(cur), "happy6", "ready-Fay")
	urimtest.Through(cross(cur), "happy6", "seal1-Fay")
	urimtest.Through(cross(cur), "happy6", "mix1-1")
	show("Mix1, one turn done")
	urimtest.Through(cross(cur), "happy6", "mix1-3")
	show("Check")
	urimtest.Through(cross(cur), "happy6", "check-Fay")
	urimtest.Through(cross(cur), "happy6", "seal2-Fay")
	urimtest.Through(cross(cur), "happy6", "mix2-3")
	show("Revealed")
	urimtest.Through(cross(cur), "happy6", "reveal-Fay")
	show("Completed")
	println(urim.Render(""))
	println(urim.Stats())
}

// Output:
// === Join
// # Urim: Secret Santa for Office Crew
//
// 6 people have joined. Nobody can peek: every phone signs its own moves and a tampered hat cancels the draw.
//
// <gno-button href="http://localhost:3000/d/1?join=1" label="Join on your phone" /> <gno-button href="http://localhost:3000/d/1" label="View in app" variant="outline" />
//
// | | |
// |---|---|
// | Budget | £20 |
// | Exchange | 18 Dec |
// | Mode | live (10 minutes per step) |
// | Phase | Join: open for joining |
// | Deadline | 2009-02-27 23:31 UTC (block time) |
//
// ## People
//
// 1. Ada (organiser)
// 2. Bea
// 3. Cai
// 4. Dov
// 5. Eli
// 6. Fay
//
// ## Checks
//
// - Checks start after the first shuffle.
//
// === Locked, half checked in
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
// | Phase | Locked: checking in, 3/6 phones ready |
// | Deadline | 2009-02-13 23:41 UTC (block time) |
//
// ## People
//
// 1. Ada (organiser) · ✓
// 2. Bea · ✓
// 3. Cai · ✓
// 4. Dov
// 5. Eli
// 6. Fay
//
// ## Checks
//
// - Checks start after the first shuffle.
//
// === Mix1, one turn done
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
// | Phase | Mix1: shuffling, turn 2 of 3 |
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
// - Round 1: ✓ · · (1/3)
// - Round 2: · · · (0/3)
//
// ## Checks
//
// - Checks start after the first shuffle.
//
// === Check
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
// `3bc451` → `83adff` → `3d894d` → `2e9ec8` → `c85c26` → `689b82` → back to the start
//
// ## Checks
//
// - Phones that found their own slot: 0/6
//
// === Revealed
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
// | Phase | Revealed: names revealed on each phone |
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
// - Round 2: ✓ ✓ ✓ (3/3)
//
// ## Slots in the circle
//
// Each slot gives to the next one, wrapping round. Nobody but its owner knows whose slot is whose.
//
// `3bc451` → `83adff` → `3d894d` → `2e9ec8` → `c85c26` → `689b82` → back to the start
//
// ## Checks
//
// - Every phone found its own slot: ✓
// - One slip for every slot: ✓
// - Phones that opened a genuine slip: 0/6
//
// === Completed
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
// | Phase | Revealed: everyone has their name |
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
// - Round 2: ✓ ✓ ✓ (3/3)
//
// ## Slots in the circle
//
// Each slot gives to the next one, wrapping round. Nobody but its owner knows whose slot is whose.
//
// `3bc451` → `83adff` → `3d894d` → `2e9ec8` → `c85c26` → `689b82` → back to the start
//
// ## Checks
//
// - Every phone found its own slot: ✓
// - One slip for every slot: ✓
// - Phones that opened a genuine slip: 6/6
//
// # Urim: Secret Santa nobody can peek at
//
// Draw Secret Santa names online so nobody, not even the organiser, can peek or rig who gets whom.
//
// <gno-button href="http://localhost:3000" label="Start a draw on your phone" />
//
// ## Open draws
//
// No open draws right now.
//
// ## Counter
//
// | Draws completed | People | Voided |
// |---|---|---|
// | 1 | 6 | 0 |
//
// {"completed":1,"people":6,"voided":0,"draws":1}
