// PKGPATH: gno.land/r/g1jg8mtutu9khhfwc4nxmuhcpftf0pajdhfvsqf5/main

// A void claim must match the phase: "my slot is missing" only in Check.
// Here Eli's genuine Check-phase claim arrives during Join of the same draw.
package main

import "gno.land/r/g1jg8mtutu9khhfwc4nxmuhcpftf0pajdhfvsqf5/urimtest"

func main(cur realm) {
	urimtest.Through(cross(cur), "swap-slot", "join-Fay")
	urimtest.Do(cross(cur), "swap-slot", "void-Eli")
}

// Error:
// urim: Void takes "my slot is missing" in Check or "my slip is missing or duplicated" after the reveal
