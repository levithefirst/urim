// PKGPATH: gno.land/r/g1jg8mtutu9khhfwc4nxmuhcpftf0pajdhfvsqf5/main

// A call whose nonce was changed after signing fails signature verification in the realm.
package main

import (
	"gno.land/r/g1jg8mtutu9khhfwc4nxmuhcpftf0pajdhfvsqf5/urim"
	"gno.land/r/g1jg8mtutu9khhfwc4nxmuhcpftf0pajdhfvsqf5/urimtest"
)

func main(cur realm) {
	urimtest.Through(cross(cur), "happy6", "join-Fay")
	urimtest.Do(cross(cur), "happy6", "lock-bad-sig")
}

var _ = urim.Render

// Error:
// urim: bad signature
