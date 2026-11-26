// PKGPATH: gno.land/r/g1jg8mtutu9khhfwc4nxmuhcpftf0pajdhfvsqf5/main

// Only the host may lock a game.
package main

import (
	"testing"

	"gno.land/r/g1jg8mtutu9khhfwc4nxmuhcpftf0pajdhfvsqf5/rolecall"
)

func main(cur realm) {
	testing.SetRealm(testing.NewUserRealm("g1jg8mtutu9khhfwc4nxmuhcpftf0pajdhfvsqf5"))
	id := rolecall.New(cross(cur))
	testing.SetRealm(testing.NewUserRealm("g1us8428u2a5satrlxzagqqa5m6vmuze025anjlj"))
	rolecall.Lock(cross(cur), id)
}

// Error:
// rolecall: only the host can lock
