// PKGPATH: gno.land/r/g1jg8mtutu9khhfwc4nxmuhcpftf0pajdhfvsqf5/main

// The organiser tries to take a shuffle turn. In a roster of 6 the organiser is never a shuffler: rejected.
package main

import (
	"gno.land/r/g1jg8mtutu9khhfwc4nxmuhcpftf0pajdhfvsqf5/urim"
	"gno.land/r/g1jg8mtutu9khhfwc4nxmuhcpftf0pajdhfvsqf5/urimtest"
)

func main(cur realm) {
	urimtest.Through(cross(cur), "happy6", "seal1-Fay")
	urimtest.Do(cross(cur), "happy6", "mix-by-organiser")
}

var _ = urim.Render

// Error:
// hat: not your shuffle turn
