// PKGPATH: gno.land/r/g1jg8mtutu9khhfwc4nxmuhcpftf0pajdhfvsqf5/main

// Only the organiser key may lock the roster.
package main

import (
	"gno.land/r/g1jg8mtutu9khhfwc4nxmuhcpftf0pajdhfvsqf5/urim"
	"gno.land/r/g1jg8mtutu9khhfwc4nxmuhcpftf0pajdhfvsqf5/urimtest"
)

func main(cur realm) {
	urimtest.Through(cross(cur), "happy6", "join-Fay")
	urimtest.Do(cross(cur), "happy6", "lock-by-guest")
}

var _ = urim.Render

// Error:
// urim: only the organiser can lock the roster
