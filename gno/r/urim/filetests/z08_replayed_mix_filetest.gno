// PKGPATH: gno.land/r/g1jg8mtutu9khhfwc4nxmuhcpftf0pajdhfvsqf5/main

// Replaying shuffler 1 turn after it is done is rejected: wrong turn, and a stale nonce.
package main

import (
	"gno.land/r/g1jg8mtutu9khhfwc4nxmuhcpftf0pajdhfvsqf5/urim"
	"gno.land/r/g1jg8mtutu9khhfwc4nxmuhcpftf0pajdhfvsqf5/urimtest"
)

func main(cur realm) {
	urimtest.Through(cross(cur), "happy6", "mix1-2")
	urimtest.Do(cross(cur), "happy6", "replay-mix1-1")
}

var _ = urim.Render

// Error:
// urim: replayed or stale nonce
