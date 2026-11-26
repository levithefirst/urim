// PKGPATH: gno.land/r/g1jg8mtutu9khhfwc4nxmuhcpftf0pajdhfvsqf5/main

// Five players deal Werewolf roles through p/hat, each from their own
// address. The realm never stores who holds which slot. (The onions here are
// stand-in bytes of the right size: p/hat checks shapes, phones do the crypto.)
package main

import (
	"crypto/sha256"
	"encoding/base64"
	"encoding/hex"
	"strconv"
	"strings"
	"testing"

	"gno.land/r/g1jg8mtutu9khhfwc4nxmuhcpftf0pajdhfvsqf5/rolecall"
)

var players = []address{
	"g1jg8mtutu9khhfwc4nxmuhcpftf0pajdhfvsqf5",
	"g1us8428u2a5satrlxzagqqa5m6vmuze025anjlj",
	"g1mk8ce2fqpvqr2zfdy99tq4m44tqtgn2w8fefaz",
	"g1ywc3ggtsd4fy2ft9tdaxzw5d78tdf2rk0nefmn",
	"g1z6zjzq8sq6pz8h5qp8sxk0t7v4pnsj0ygdk3ya",
}

func bytesOf(tag string, i, size int) []byte {
	out := make([]byte, size)
	sum := sha256.Sum256([]byte(tag + strconv.Itoa(i)))
	for j := range out {
		out[j] = sum[j%32] + byte(j/32)
	}
	return out
}

func main(cur realm) {
	testing.SetRealm(testing.NewUserRealm(players[0]))
	id := rolecall.New(cross(cur))
	for i, p := range players {
		testing.SetRealm(testing.NewUserRealm(p))
		seed := bytesOf("seed", i, 32)
		commit := sha256.Sum256(seed)
		rolecall.Join(cross(cur), id, hex.EncodeToString(bytesOf("box", i, 32)), hex.EncodeToString(commit[:]))
	}
	testing.SetRealm(testing.NewUserRealm(players[0]))
	rolecall.Lock(cross(cur), id)
	for i, p := range players {
		testing.SetRealm(testing.NewUserRealm(p))
		rolecall.Ready(cross(cur), id, hex.EncodeToString(bytesOf("seed", i, 32)))
	}
	// Three shufflers: each onion is a 32-byte slot under three 48-byte layers.
	items := make([][]byte, len(players))
	for i, p := range players {
		testing.SetRealm(testing.NewUserRealm(p))
		items[i] = bytesOf("onion", i, 32+48*3)
		rolecall.Seal(cross(cur), id, base64.StdEncoding.EncodeToString(items[i]))
	}
	println(rolecall.Render(strconv.Itoa(id)))
	for turn := 0; turn < 3; turn++ {
		var out []string
		for k := len(items) - 1; k >= 0; k-- { // peel a layer and reverse the order
			items[k] = items[k][48:]
			out = append(out, base64.StdEncoding.EncodeToString(items[k]))
		}
		testing.SetRealm(testing.NewUserRealm(rolecall.Next(id)))
		rolecall.Mix(cross(cur), id, strings.Join(out, ","))
	}
	for _, p := range players {
		testing.SetRealm(testing.NewUserRealm(p))
		rolecall.Confirm(cross(cur), id)
	}
	println(rolecall.Render(strconv.Itoa(id)))
}

// Output:
// # Rolecall game 1
//
// 5 players · Mix1
//
//
// # Rolecall game 1
//
// 5 players · Revealed
//
// Find your slot fingerprint on your phone:
//
// - `4cef60` werewolf
// - `1b6ff1` seer
// - `0161e8` villager
// - `7dfe74` villager
// - `48497c` villager
