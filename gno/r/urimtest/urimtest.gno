// Package urimtest replays signed draws into r/urim for its filetests.
// It is a local test helper and is never deployed.
//
// The vectors (vectors.gno) are whole draws played by six phones in
// web/lib/sim.ts with real libsodium keys, so every signature, onion and
// shuffle the realm sees here is genuine. Gno has Ed25519 verification but
// no signing or sealed boxes, which is why they are made outside.
package urimtest

import (
	"strconv"

	"gno.land/r/g1jg8mtutu9khhfwc4nxmuhcpftf0pajdhfvsqf5/urim"
)

type step struct {
	label string
	fn    string
	args  []string
}

var next = map[string]int{} // scenario -> index of the next step Through runs

// Through runs every step of the scenario that has not run yet, up to and
// including the one labelled upto.
func Through(cur realm, scenario, upto string) {
	steps := mustScenario(scenario)
	for i := next[scenario]; i < len(steps); i++ {
		next[scenario] = i + 1
		play(cur, steps[i])
		if steps[i].label == upto {
			return
		}
	}
	panic("urimtest: no step " + upto + " in " + scenario)
}

// Do runs the single step labelled label, wherever it is in the scenario.
// Used for replays and for signed calls that are not part of the flow.
func Do(cur realm, scenario, label string) {
	for _, s := range mustScenario(scenario) {
		if s.label == label {
			play(cur, s)
			return
		}
	}
	panic("urimtest: no step " + label + " in " + scenario)
}

func mustScenario(name string) []step {
	s, ok := scenarios[name]
	if !ok {
		panic("urimtest: no scenario " + name)
	}
	return s
}

func play(cur realm, s step) {
	a := s.args
	switch s.fn {
	case "Create":
		urim.Create(cross(cur), a[0], a[1], a[2], a[3], a[4], n(a[5]), a[6])
	case "Join":
		urim.Join(cross(cur), n(a[0]), a[1], a[2], a[3], a[4], n(a[5]), a[6])
	case "Lock":
		urim.Lock(cross(cur), n(a[0]), a[1], n(a[2]), a[3])
	case "Ready":
		urim.Ready(cross(cur), n(a[0]), a[1], a[2], n(a[3]), a[4])
	case "Seal":
		urim.Seal(cross(cur), n(a[0]), a[1], a[2], n(a[3]), a[4])
	case "Mix":
		urim.Mix(cross(cur), n(a[0]), a[1], a[2], n(a[3]), a[4])
	case "Confirm":
		urim.Confirm(cross(cur), n(a[0]), a[1], n(a[2]), a[3])
	case "Void":
		urim.Void(cross(cur), n(a[0]), a[1], a[2], n(a[3]), a[4])
	case "Relink":
		urim.Relink(cross(cur), n(a[0]), n(a[1]), a[2], n(a[3]), a[4])
	default:
		panic("urimtest: unknown function " + s.fn)
	}
}

func n(s string) int64 {
	v, err := strconv.ParseInt(s, 10, 64)
	if err != nil {
		panic(err.Error())
	}
	return v
}
