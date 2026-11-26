// PKGPATH: gno.land/r/g1jg8mtutu9khhfwc4nxmuhcpftf0pajdhfvsqf5/main

// Someone who is not the expected shuffler signs a Mix turn: rejected, nothing changes.
package main

import (
	"gno.land/r/g1jg8mtutu9khhfwc4nxmuhcpftf0pajdhfvsqf5/urim"
	"gno.land/r/g1jg8mtutu9khhfwc4nxmuhcpftf0pajdhfvsqf5/urimtest"
)

func main(cur realm) {
	urimtest.Through(cross(cur), "happy6", "seal1-Fay")
	urimtest.Do(cross(cur), "happy6", "mix-by-wrong-shuffler")
}

var _ = urim.Render

// Error:
// hat: not your shuffle turn
