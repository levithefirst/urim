// Package rolecall deals secret Werewolf / Mafia roles with p/hat: one
// werewolf, one seer, everyone else a villager. Each player's phone gets an
// anonymous slot through one shuffle round; roles go to circle positions,
// so a player knows their own role and nobody knows anyone else's.
// Players use their own wallets: a role deal needs no relay.
package rolecall

import (
	"crypto/sha256"
	"encoding/base64"
	"encoding/hex"
	"strconv"
	"strings"
	"time"

	"gno.land/p/nt/avl/v0"

	"gno.land/p/g1jg8mtutu9khhfwc4nxmuhcpftf0pajdhfvsqf5/hat"
)

type game struct {
	host    address
	players []address
	hat     *hat.Hat
}

var (
	games avl.Tree // id -> *game
	last  int
)

// New opens a game; the caller hosts it and is the only one who can lock it.
func New(cur realm) int {
	last++
	h := hat.New(hat.Options{Rounds: 1, Step: 10 * time.Minute, JoinWindow: 24 * time.Hour}, time.Now())
	games.Set(strconv.Itoa(last), &game{host: cur.Previous().Address(), hat: h})
	return last
}

func Join(cur realm, id int, boxPub, commit string) {
	g := get(id)
	for _, p := range g.players {
		if p == cur.Previous().Address() {
			panic("rolecall: already joined")
		}
	}
	_, err := g.hat.Add(unhex(boxPub), unhex(commit), time.Now())
	check(err)
	g.players = append(g.players, cur.Previous().Address())
}

func Lock(cur realm, id int) {
	g := get(id)
	if cur.Previous().Address() != g.host {
		panic("rolecall: only the host can lock")
	}
	check(g.hat.Lock(-1, time.Now()))
}

func Ready(cur realm, id int, seed string) {
	g := get(id)
	roster := sha256.Sum256([]byte(strings.Join(addrs(g.players), ",")))
	check(g.hat.Ready(g.seat(cur), unhex(seed), roster[:], time.Now()))
}

func Seal(cur realm, id int, onion string) {
	g := get(id)
	b, err := base64.StdEncoding.DecodeString(onion)
	check(err)
	check(g.hat.Seal(g.seat(cur), b, time.Now()))
}

func Mix(cur realm, id int, items string) {
	g := get(id)
	var out [][]byte
	for _, s := range strings.Split(items, ",") {
		b, err := base64.StdEncoding.DecodeString(s)
		check(err)
		out = append(out, b)
	}
	check(g.hat.Mix(g.seat(cur), out, time.Now()))
}

func Confirm(cur realm, id int) {
	g := get(id)
	check(g.hat.Confirm(g.seat(cur), time.Now()))
}

// Role is the role dealt to circle position k: the realm's own seed-ordered
// circle puts the werewolf first and the seer second.
func Role(k int) string {
	switch k {
	case 0:
		return "werewolf"
	case 1:
		return "seer"
	}
	return "villager"
}

func Render(path string) string {
	id, _ := strconv.Atoi(strings.TrimPrefix(path, ":"))
	v := games.Get(strconv.Itoa(id))
	if v == nil {
		return "# Rolecall\n\nSecret Werewolf roles dealt with the Urim hat: nobody, not even the host, knows who is who.\n"
	}
	h := v.(*game).hat
	out := "# Rolecall game " + strconv.Itoa(id) + "\n\n" + strconv.Itoa(h.Size()) + " players. Phase: " + h.Phase().String() + "\n\n"
	if h.Phase() == hat.Revealed {
		for k, s := range h.Slots() {
			out += "- `" + hat.Fingerprint(s) + "` " + Role(k) + "\n"
		}
	}
	return out
}

func get(id int) *game {
	v := games.Get(strconv.Itoa(id))
	if v == nil {
		panic("rolecall: no such game")
	}
	return v.(*game)
}

func (g *game) seat(cur realm) int {
	for i, p := range g.players {
		if p == cur.Previous().Address() {
			return i
		}
	}
	panic("rolecall: not in this game")
}

func addrs(list []address) []string {
	out := make([]string, len(list))
	for i, a := range list {
		out[i] = a.String()
	}
	return out
}

func unhex(s string) []byte {
	b, err := hex.DecodeString(s)
	check(err)
	return b
}

func check(err error) {
	if err != nil {
		panic(err.Error())
	}
}
