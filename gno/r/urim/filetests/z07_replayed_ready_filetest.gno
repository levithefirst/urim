// PKGPATH: gno.land/r/g1jg8mtutu9khhfwc4nxmuhcpftf0pajdhfvsqf5/main

// A replayed Ready call (same signature, same nonce) is rejected.
package main

import (
	"gno.land/r/g1jg8mtutu9khhfwc4nxmuhcpftf0pajdhfvsqf5/urim"
	"gno.land/r/g1jg8mtutu9khhfwc4nxmuhcpftf0pajdhfvsqf5/urimtest"
)

func main(cur realm) {
	urimtest.Through(cross(cur), "happy6", "ready-Bea")
	urimtest.Do(cross(cur), "happy6", "replay-ready-Bea")
}

var _ = urim.Render

// Error:
// urim: replayed or stale nonce
